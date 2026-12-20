// SPDX-FileCopyrightText: 2026 Mark Phelps
// SPDX-License-Identifier: Apache-2.0

#pragma once

#include <stdbool.h>
#include <stdint.h>

#include "esp_err.h"

typedef struct {
    bool present;
    bool charging;
    bool on_battery;
    // The fuel-gauge estimate from 0 through 100, or -1 when it is unknown.
    int8_t percent;
} bop_battery_status_t;

esp_err_t bop_power_start(void);
bool bop_power_on_battery(void);
// Asks the power task to switch the board off through the AXP2101, a few
// seconds later so the log reaches the SD card. The request names the power
// source it was timed for, battery or USB, and the idle time for the log; when
// the source changed in between, the board stays on. It does nothing without
// the AXP2101. Safe to call from any task, also repeatedly.
void bop_power_request_off(bool on_battery_source, int idle_minutes);
// Reports no battery until the power monitor has read the AXP2101 once.
void bop_power_get_battery(bop_battery_status_t *status);
