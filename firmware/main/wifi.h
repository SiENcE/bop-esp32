// SPDX-FileCopyrightText: 2026 Mark Phelps
// SPDX-License-Identifier: Apache-2.0

#pragma once

#include <stdbool.h>
#include <stdint.h>

#include "bop_esp_err.h"
#include "credentials.h"

typedef struct {
    bool connected;
    uint32_t connects;
    uint32_t disconnects;
    uint32_t reconnect_attempts;
    // The ESP-IDF reason of the latest disconnect, 0 before the first one.
    uint8_t last_reason;
    // When the station last lost or started looking for its network, from
    // esp_timer_get_time. Zero while it is connected.
    int64_t offline_since_us;
} bop_wifi_status_t;

// What the status screen shows about the station. No field is secret: the
// network name already appears in the setup portal and in the portal log.
typedef struct {
    char ssid[33];
    int8_t rssi;
    uint8_t channel;
    char ip[16];
    char country[3];
} bop_wifi_details_t;

// The two failures a parent can fix differ: a network that is not found and a
// password that is refused. Everything else is a passing fault.
typedef enum {
    BOP_WIFI_FAULT_NONE,
    BOP_WIFI_FAULT_NOT_FOUND,
    BOP_WIFI_FAULT_REFUSED,
    BOP_WIFI_FAULT_OTHER,
} bop_wifi_fault_t;

esp_err_t bop_wifi_init(void);
esp_err_t bop_wifi_connect(const bop_credentials_t *credentials);
esp_err_t bop_wifi_connect_bounded(const bop_credentials_t *credentials);
esp_err_t bop_wifi_prepare_portal(void);
esp_err_t bop_wifi_start_portal_ap(const char *ssid, const char *password);
esp_err_t bop_wifi_stop_portal_ap(void);
bool bop_wifi_is_connected(void);
void bop_wifi_get_status(bop_wifi_status_t *status);
// Fills what is known now. A field without a value stays empty or zero.
void bop_wifi_get_details(bop_wifi_details_t *details);
bop_wifi_fault_t bop_wifi_fault(uint8_t reason);
// A short English text for a disconnect reason, for the status screen.
const char *bop_wifi_reason_text(uint8_t reason);
bool bop_wifi_wait_connected(void);
esp_err_t bop_time_sync(void);
// Radio power saving on battery, full speed on USB power.
void bop_wifi_set_power_save(bool enabled);
// Keeps the radio awake between a true and the matching false call, even on
// battery. Downloads and commands hold it, so they run at full speed.
void bop_wifi_hold_awake(bool hold);
// Keeps the radio awake for this long, also on battery. A new call extends it.
void bop_wifi_keep_awake_for(uint32_t milliseconds);
