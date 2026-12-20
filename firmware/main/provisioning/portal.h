// SPDX-FileCopyrightText: 2026 Mark Phelps
// SPDX-License-Identifier: Apache-2.0

#pragma once

#include <stdbool.h>

#include "bop_esp_err.h"

#define BOP_PORTAL_AP_NAME_CAPACITY 15
#define BOP_PORTAL_AP_PASSWORD_CAPACITY 11
#define BOP_PORTAL_QR_PAYLOAD_CAPACITY 64

typedef struct {
    char ap_name[BOP_PORTAL_AP_NAME_CAPACITY];
    char ap_password[BOP_PORTAL_AP_PASSWORD_CAPACITY];
    char qr_payload[BOP_PORTAL_QR_PAYLOAD_CAPACITY];
} bop_portal_config_t;

esp_err_t bop_portal_prepare(bop_portal_config_t *configuration);
esp_err_t bop_portal_start(const bop_portal_config_t *configuration);

// A provisioned Bop reaches the portal through a restart, so the portal runs
// with the memory of a setup start and not beside the player. The request
// survives the software restart in RTC memory and nothing else: a power cut
// clears it. The restart follows a short delay, so the SD card log keeps the
// reason. The Spotify values stay in NVS and the cache stays.
void bop_portal_request_setup(const char *reason);
// True once after a restart that bop_portal_request_setup caused.
bool bop_portal_take_setup_request(void);
// Logs whether the last portal scan heard the saved network, and with which
// channel and security. Names are not secret: the portal logs them already.
void bop_portal_log_saved_network(const char *ssid, bool has_key);
// The phones connected to the setup network now.
int bop_portal_client_count(void);
