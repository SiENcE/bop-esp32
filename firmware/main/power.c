// SPDX-FileCopyrightText: 2026 Mark Phelps
// SPDX-License-Identifier: Apache-2.0

#include "power.h"

#include <stdatomic.h>
#include <stdint.h>

#include "bsp/esp32_s3_touch_amoled_1_8.h"
#include "driver/i2c_master.h"
#include "esp_log.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "wifi.h"

#define AXP2101_ADDRESS 0x34
#define AXP2101_CHIP_ID_REGISTER 0x03
#define AXP2101_CHIP_ID 0x4A
#define AXP2101_STATUS1_REGISTER 0x00
#define AXP2101_STATUS2_REGISTER 0x01
#define AXP2101_GAUGE_CONTROL_REGISTER 0x18
#define AXP2101_BATTERY_PERCENT_REGISTER 0xA4
#define AXP2101_BATTERY_CONNECTED_BIT (1U << 3)
#define AXP2101_VBUS_GOOD_BIT (1U << 5)
#define AXP2101_GAUGE_ENABLE_BIT (1U << 3)
#define AXP2101_CURRENT_DIRECTION_SHIFT 5
#define AXP2101_CURRENT_DIRECTION_MASK 0x3U
#define AXP2101_CURRENT_DIRECTION_CHARGE 0x1U
#define AXP2101_COMMON_CONFIG_REGISTER 0x10
#define AXP2101_SOFTWARE_POWER_OFF_BIT (1U << 0)
#define POWER_POLL_MS 5000
// The SD card writer stores the log every two seconds, so the reason for the
// power-off reaches the card before the power goes.
#define POWER_OFF_LOG_DELAY_MS 3000

static const char *TAG = "bop_power";
static i2c_master_dev_handle_t power_device;
static TaskHandle_t power_task_handle;
static atomic_bool power_off_requested;
static atomic_bool requested_on_battery;
static atomic_int requested_minutes;
static atomic_bool on_battery;
static atomic_bool battery_present;
static atomic_bool battery_charging;
static atomic_int battery_percent = -1;

static esp_err_t read_register(uint8_t address, uint8_t *value)
{
    return i2c_master_transmit_receive(power_device, &address, 1, value, 1, 1000);
}

static esp_err_t write_register(uint8_t address, uint8_t value)
{
    const uint8_t buffer[2] = {address, value};
    return i2c_master_transmit(power_device, buffer, sizeof(buffer), 1000);
}

// The battery percentage comes from the AXP2101 fuel gauge, which this bit
// enables. A read-modify-write sets only the gauge bit, so the charger and
// watchdog bits in the same register keep whatever the board configured.
static void enable_fuel_gauge(void)
{
    uint8_t control = 0;
    esp_err_t error = read_register(AXP2101_GAUGE_CONTROL_REGISTER, &control);
    if (error == ESP_OK && (control & AXP2101_GAUGE_ENABLE_BIT) == 0) {
        error = write_register(
            AXP2101_GAUGE_CONTROL_REGISTER, control | AXP2101_GAUGE_ENABLE_BIT);
    }
    if (error != ESP_OK) {
        ESP_LOGW(TAG, "AXP2101 fuel gauge is unavailable: %s", esp_err_to_name(error));
    }
}

static void update_battery_details(bool present)
{
    if (!present) {
        atomic_store(&battery_charging, false);
        atomic_store(&battery_percent, -1);
        return;
    }

    uint8_t status = 0;
    if (read_register(AXP2101_STATUS2_REGISTER, &status) == ESP_OK) {
        uint8_t direction = (status >> AXP2101_CURRENT_DIRECTION_SHIFT)
            & AXP2101_CURRENT_DIRECTION_MASK;
        atomic_store(&battery_charging, direction == AXP2101_CURRENT_DIRECTION_CHARGE);
    }

    uint8_t percent = 0;
    if (read_register(AXP2101_BATTERY_PERCENT_REGISTER, &percent) == ESP_OK) {
        atomic_store(&battery_percent, percent <= 100 ? (int)percent : -1);
    }
}

static void update_power_source(void)
{
    uint8_t status = 0;
    esp_err_t error = read_register(AXP2101_STATUS1_REGISTER, &status);
    if (error != ESP_OK) {
        ESP_LOGW(TAG, "AXP2101 status read failed: %s", esp_err_to_name(error));
        return;
    }

    bool present = (status & AXP2101_BATTERY_CONNECTED_BIT) != 0;
    update_battery_details(present);
    atomic_store(&battery_present, present);

    bool next_on_battery = present && (status & AXP2101_VBUS_GOOD_BIT) == 0;
    bool previous_on_battery = atomic_exchange(&on_battery, next_on_battery);
    if (previous_on_battery != next_on_battery) {
        ESP_LOGI(TAG, "Power source: %s", next_on_battery ? "battery" : "USB");
        bop_wifi_set_power_save(next_on_battery);
    }
}

// The AXP2101 cuts every rail, the ESP32 included, so this returns only when
// the power-off failed. A press of the power button starts the board again.
static void power_off(void)
{
    // The UI timed the request for one power source. A charger plugged in or
    // pulled since counts as use, and the UI starts its clock again.
    update_power_source();
    if (atomic_load(&on_battery) != atomic_load(&requested_on_battery)) {
        ESP_LOGI(TAG, "Power-off cancelled: the power source changed");
        return;
    }
    ESP_LOGW(
        TAG,
        "Turning the board off after %d minutes without use on %s",
        atomic_load(&requested_minutes),
        atomic_load(&on_battery) ? "battery" : "USB");
    vTaskDelay(pdMS_TO_TICKS(POWER_OFF_LOG_DELAY_MS));
    uint8_t control = 0;
    esp_err_t error = read_register(AXP2101_COMMON_CONFIG_REGISTER, &control);
    if (error == ESP_OK) {
        error = write_register(
            AXP2101_COMMON_CONFIG_REGISTER, control | AXP2101_SOFTWARE_POWER_OFF_BIT);
    }
    vTaskDelay(pdMS_TO_TICKS(1000));
    ESP_LOGE(TAG, "AXP2101 power-off failed: %s", esp_err_to_name(error));
}

static void power_task(void *argument)
{
    (void)argument;
    for (;;) {
        update_power_source();
        ulTaskNotifyTake(pdTRUE, pdMS_TO_TICKS(POWER_POLL_MS));
        if (atomic_load(&power_off_requested)) {
            power_off();
            atomic_store(&power_off_requested, false);
        }
    }
}

esp_err_t bop_power_start(void)
{
    if (power_device != NULL) {
        return ESP_ERR_INVALID_STATE;
    }

    i2c_master_bus_handle_t bus = bsp_i2c_get_handle();
    if (bus == NULL) {
        return ESP_ERR_INVALID_STATE;
    }
    const i2c_device_config_t configuration = {
        .dev_addr_length = I2C_ADDR_BIT_LEN_7,
        .device_address = AXP2101_ADDRESS,
        .scl_speed_hz = 100000,
    };
    esp_err_t error = i2c_master_bus_add_device(bus, &configuration, &power_device);
    if (error != ESP_OK) {
        return error;
    }

    uint8_t chip_id = 0;
    error = read_register(AXP2101_CHIP_ID_REGISTER, &chip_id);
    if (error != ESP_OK || chip_id != AXP2101_CHIP_ID) {
        ESP_LOGW(TAG, "AXP2101 probe failed (id=0x%02x)", chip_id);
        i2c_master_bus_rm_device(power_device);
        power_device = NULL;
        return error == ESP_OK ? ESP_ERR_NOT_FOUND : error;
    }

    enable_fuel_gauge();
    update_power_source();
    if (xTaskCreate(power_task, "bop_power", 3072, NULL, 3, &power_task_handle) != pdPASS) {
        i2c_master_bus_rm_device(power_device);
        power_device = NULL;
        return ESP_ERR_NO_MEM;
    }
    ESP_LOGI(TAG, "AXP2101 power monitor started");
    return ESP_OK;
}

void bop_power_request_off(bool on_battery_source, int idle_minutes)
{
    // One request at a time: its values stay as set until the power task has
    // acted on it and cleared the flag.
    if (power_task_handle == NULL || atomic_load(&power_off_requested)) {
        return;
    }
    atomic_store(&requested_on_battery, on_battery_source);
    atomic_store(&requested_minutes, idle_minutes);
    atomic_store(&power_off_requested, true);
    xTaskNotifyGive(power_task_handle);
}

bool bop_power_on_battery(void)
{
    return atomic_load(&on_battery);
}

void bop_power_get_battery(bop_battery_status_t *status)
{
    // Each field is atomic on its own, so a read during a poll can mix two
    // polls. The display only shows this, and the next poll corrects it.
    status->present = atomic_load(&battery_present);
    status->charging = atomic_load(&battery_charging);
    status->on_battery = atomic_load(&on_battery);
    int percent = atomic_load(&battery_percent);
    status->percent = (int8_t)(status->present ? percent : -1);
}
