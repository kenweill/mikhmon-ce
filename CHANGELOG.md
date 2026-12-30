# 📋 Changelog — MikhMon CE
All notable changes to this project are documented here.

> Before upgrading any version: keep your include/config.php. If you customised your voucher templates, also back up the voucher/template*.php files and your logo in img/ before replacing files.

---

## [1.4.2] - 2026-12-30

> Fixes a settings problem that could stop MikhMon from loading.

### 🔧 Fixed
- **Settings** — An apostrophe or backslash in the hotspot name, DNS name, currency, router address or a username could corrupt include/config.php and stop MikhMon from loading. These two characters are now removed when saving
- **Settings** — Text containing double quotes is no longer cut off when the settings page is reopened

---

## [1.4.1] - 2026-12-30

> Security update for the public status pages. Upgrading is recommended for all users.

### 🔒 Security
- **Script injection on the public status pages** — Fixed in status/index.php and status/status.php
  - What was wrong: the voucher code typed into the check form, or placed in the page address, was shown on the page without being cleaned. These pages need no login
  - Why it matters: someone could craft a link or form that runs their own script in your browser. If you are logged in to MikhMon in that browser, the script could act as you, such as viewing or changing your hotspot users and settings
  - Who is most at risk: installations reachable by others, such as hotspot customers on the same network, port forwarding or a public server. Running locally lowers the risk but does not remove it, since a malicious link opens in your own browser
  - What changed: that text is now always displayed as plain text. Normal voucher checks work as before
  - Origin: inherited from the original MikhMon. It does not show up in normal use, which is why it went unnoticed

---

## [1.4.0] - 2026-12-29

> Update notifications, a clearer dashboard and Windows launcher 1.1.0.

### ✨ Added
- **Update notification** — The dashboard shows a notice when a newer MikhMon CE release is available, with a link to it
- **About page** — Shows the same notice when a newer release is available, and now links to the website, mikhmonce.com
- The update check runs in your browser, at most once a day on the dashboard, and MikhMon keeps working normally without internet
- **Dashboard** — Shows the PHP version of the server MikhMon is running on
- **Windows Bundle launcher** — Shows its own version number (1.1.0), separate from the MikhMon CE version

### 🔄 Changed
- **Dashboard** — Uptime is shown in a shorter, readable format such as 3d 5h 12m, the same before and after auto-refresh
- **Dashboard** — Router date and time are shown as December 29, 2026 1:03 AM
- **Dashboard** — Free memory and free HDD are shown together with their total sizes
- **Dashboard** — Income box shows voucher counts as Today (0 sold) instead of 0vcr
- **Dashboard** — The three top boxes stay the same height

### 🔧 Fixed
- **Windows Bundle launcher** — The displayed address and Open MikhMon now use the active network adapter instead of a 169.254 address, falling back to localhost when no network is found

---

## [1.3.6] - 2026-12-24

### 🔄 Changed
- **Windows Bundle** — Updated bundled PHP from 8.3.31 to 8.3.38, which includes security fixes

### 🔧 Fixed
- **`hotspot/users.php`** — Fixed the Users page reloading endlessly when the router has no hotspot users. The redirect to "all users" now only runs when a profile, comment or expiry filter returns no results

---

## [1.3.5] - 2026-11-01

### 🔧 Fixed
- **`index.php`** — Dashboard live income now refreshes as soon as the dashboard opens, instead of showing cached figures for up to 65 seconds when the report date matches today. `totalHr` is still reset only on date change
- **`admin.php`** — Fixed fragile `$currency == in_array(...)` check (string vs bool comparison) to `isset($cekindo['indo']) && in_array(...)`
- **`lib/routeros_api.class.php`** — Fixed the expiry monitor scheduler (`mikhmon_build_bgservice()`) wrongly removing or limiting valid hotspot users (issue #1). After updating, re-save your hotspot profiles in MikhMon CE so the corrected scheduler script is written to the router. Three causes:
  - ROS7 expiry comments (`yyyy-mm-dd HH:MM:SS`, 19 characters) were never recognised as ROS7 because the format check also required the text to be exactly 10 characters, so they were read as nonsense dates. The format is now detected by the dash at position 4 only
  - The date number was built by joining strings after `:tonum` had dropped the leading zero of the day, so 5 Nov became `2026115`, which is smaller than `20261031`. Any user whose expiry fell on days 1 to 9 of the following month looked already expired (ROS6 and ROS7). The date is now calculated as `yyyy*10000 + mm*100 + dd`
  - ROS6 comments had their time read from the ROS7 position (offset 11 instead of 12), giving a malformed time. The time position is now chosen per format

### 🧹 Removed
- **`index.php`**, **`include/menu.php`**, **`lang/en.php`**, **`lang/id.php`**, **`lang/es.php`**, **`lang/tl.php`**, **`process/removepactive.php`** — Removed dead PPP (secrets, profiles, active connections) code. MikhMon CE is hotspot-only: the `ppp/` folder was never part of the original MikhMon and has never existed in this project, and no menu item ever linked to it, so none of this code could be reached. Removed the PPP `GET` parameter readers, the `$pageppp` array and its check in the page layout condition, the ten PPP routing branches in `index.php`, the three PPP active-menu branches in `menu.php`, the three unused `$_ppp_*` language strings in each of the four language files, and the orphaned `process/removepactive.php`. No change to hotspot behavior

---

## [1.3.4] - 2026-05-29

### 🔧 Fixed
- **`hotspot/adduserprofile.php`**, **`hotspot/userprofilebyname.php`** — Mac Cookie Timeout on hotspot user profiles now matches the Validity value when an expiry mode is set. Previously it always defaulted to RouterOS's 3-day default regardless of the validity entered. When expiry mode is None, it keeps the 3-day default since there is no validity to use
- **`lib/routeros_api.class.php`** — Fixed regression in `mikhmon_build_onlogin()` where `$year` and `$month` were extracted using ROS7 date positions but used inside the ROS6 `$getxp = 15` branch — causing broken expiry date reconstruction on ROS6. Rewrote date extraction with dual-format detection at runtime inside the on-login script: checks `[:len $date] = 10 and [:pick $date 4] = "-"` for ROS7 (`yyyy-mm-dd`), falls back to ROS6 (`mon/dd/yyyy`) otherwise. All four `$getxp` cases are handled including `= 19` for ROS7's longer timestamp. `mikhmon_build_bgservice()` was already ROS6/ROS7 compatible with dual-format `dateint` and `isvalid` checks — no changes needed there
- **`hotspot/userprofilebyname.php`** — Replaced hardcoded inline `$onlogin` and `$bgservice` strings with calls to `mikhmon_build_onlogin()` and `mikhmon_build_bgservice()`. The edit profile page was bypassing the shared functions entirely, so fixes to `routeros_api.class.php` had no effect when editing existing profiles. Now both create and edit profile go through the same shared functions. Existing profiles should be re-saved through MikhMon CE to update their on-login and monitor scheduler scripts on MikroTik

---

## [1.3.3] - 2026-05-28

### ✨ Added
- **`include/about.php`** — Changelog now displayed in the About page, fetched live from GitHub raw URL so it updates automatically on every push without needing to pull changes to the server. Falls back to local `CHANGELOG.md` if GitHub is unreachable. Rendered as HTML from markdown. Displayed in a scrollable 400px box so the page stays clean as the changelog grows

### 🔧 Fixed
- **`process/removehotspotuserbycomment.php`** — Rewrote deletion loop to use batched API calls. Previously made 4-5 individual RouterOS API calls per user (script lookup, scheduler lookup, script remove, scheduler remove, user remove), causing severe slowdowns and timeouts on large batches — e.g. 170 vouchers required up to 850 sequential API calls. Now fetches all scripts and schedulers in one call each, matches by name in PHP, then removes all scripts, schedulers, and users in 3 total API calls regardless of batch size
- **`process/removeexpiredhotspotuser.php`** — Same batched API call rewrite applied to expired user deletion

---

## [1.3.2] - 2026-05-17

### 🔧 Fixed
- **`settings/settings.php`** — Session name is now forced to lowercase and restricted to letters and numbers only. JS validator silently converts input to lowercase as the user types, then alerts and clears if spaces or special characters are detected. PHP sanitization changed from converting spaces to hyphens to fully stripping anything outside `[a-z0-9]`. Reserved name list simplified to lowercase-only since input is always lowercase. Fixes a major bug where session names with hyphens, mixed case, or special characters caused broken connectivity, inability to edit/delete router profiles, and general config corruption
- **`settings/settings.php`** — Fixed phantom `new-XXXX` entries being written to `config.php` every time the Add Router button was clicked. Root cause was the new-router block writing a placeholder entry immediately on page load before any details were entered. Rewrote the approach: no placeholder is ever written to config — clicking Add Router now just redirects to the settings form. On Save, a new router is detected by checking if `$session` starts with `new-` and writes directly to config using the actual session name the user typed. Existing router edits continue to use the original `str_replace` rename approach
- **`settings/settings.php`** — Fixed infinite redirect loop when opening the Add Router form. The `$currency == ""` guard was firing because `$data[$session]` doesn't exist for a new session, causing it to redirect back to itself endlessly. Fixed by adding `explode("-", $session)[0] != "new"` to the guard condition
- **`settings/settings.php`** — Auto Load, Idle Timeout, and Traffic Interface now default to `10`, `10`, and `1` respectively when adding a new router, matching the original placeholder defaults that were previously written to config
- **`settings/settings.php`** — Added `placeholder="e.g. Rp, Php, USD"` to the Currency input field so users know the expected format when adding a new router
- **`include/menu.php`** — Fixed wrong sidebar menu showing on the Add Router page. Dashboard, Session Settings, Upload Logo, and Template Editor were appearing before any router was saved. Two root causes: (1) `$session == "new"` never matched `new-XXXX` — fixed using `explode("-", $session)[0] == "new"`; (2) same stale check in the active-state block higher up in the file — fixed the same way

### 📝 Notes
- **`hotspot/users.php`** — Attempted to fix a zero-user redirect: when filtering by a profile with no users, the page showed an empty table. A redirect back to all-users was added (`window.location` when `$counttuser == 0`). Two issues found during implementation: (1) `$counttuser` is an array from the RouterOS `count-only` API, not an integer, so the original comparison always failed; (2) after correcting the comparison and adding a `$prof` guard, testing revealed the redirect caused a regression — selecting an empty profile opened a different profile instead of redirecting cleanly. The empty table behavior is acceptable UX and the fix was fully reverted. **Do not attempt this fix again without first resolving how `$counttuser` is populated and why the profile context is lost during redirect.**

---

## [1.3.1] - 2026-05-16

### 🔧 Fixed
- **`settings/settings.php`** — Fixed session rename causing logout: two separate issues. First, the save loop wrote config.php 12 times sequentially (once per field) — replaced with a single atomic read-modify-write. Second, a `$currency == ""` guard that runs after save was triggering because `$data[$session]` no longer exists after a rename, making `$currency` empty and firing a redirect back to the old session name which no longer exists, eventually falling through to login. Fixed by adding `!isset($_POST['save'])` to the guard so it only runs on page load, not after a save
- **`hotspot/users.php`** — Initialized `$acomment` to an empty string before the concatenation loop; previously undefined, causing a leading empty entry in the comment filter dropdown
- **`hotspot/users.php`** — Moved `</tr>` inside the user table loop so every row is properly closed; it was placed outside the loop, leaving all rows except the last unclosed
- **`include/readcfg.php`** — Removed dead `$sesname` variable that read from `$data[$session][10]` using the wrong delimiter (`+`); the field uses `=` for idle timeout, making `$sesname` always empty and never used
- **`hotspot/userbyname.php`** — Added missing `name="mac"` attribute to the Mac Address input field and wired `mac-address` into the RouterOS API set call; previously the MAC was displayed but never saved on form submit
- **`process/removehotspotuserbycomment.php`** — Added script and scheduler cleanup before user removal to match the behaviour of `removehotspotuser.php`; orphaned RouterOS scripts and schedulers were left behind on every bulk delete-by-comment. Added null/empty guards so users with no linked script or scheduler (e.g. manually created users) are safely skipped without sending a bad API call
- **`process/removeexpiredhotspotuser.php`** — Same orphan cleanup fix applied to the remove-expired-users bulk action, with the same null/empty guards
- **`hotspot/generateuser.php`** — Fixed `=` (assignment) used instead of `==` (comparison) in the Close button `elseif` condition; the branch always evaluated to true, so Close always navigated to `users-by-profile` regardless of where the user came from
- **`hotspot/generateuser.php`** — Removed duplicate `<option>4</option>` from the user length dropdown; `4` appeared twice, making the list start at 4 twice and skipping the correct order from 3 upward

---

## [1.3.0]
> Full deobfuscation release — MikhMon CE is now completely open source with no hidden code.

### 🔄 Changed — Deobfuscation Complete
- Removed all obfuscated JavaScript (`_0x` variables) across the entire codebase
- All code is now clean, readable, and fully open source compliant

### 🧹 Removed
- **Brand tamper check** (`_0x8202`) from `js/mikhmon.js` — original code destroyed the page if brand name was changed. Removed as MikhMon CE is GPL v2 licensed and rebranding is permitted
- **Brand tamper check** (`_0x8202`) from `settings/settings.php` — same check on settings page load. Removed for same reason
- **Domain whitelist restriction** (`_0x1d39`) from `settings/settings.php` — original code only allowed ping test on `xban.xyz`, `logam.id`, `minis.id`. Removed so ping test works on all domains
- **Anti-piracy alert** from `settings/vouchereditor.php` — `"Mikhmon bajakan! :)"` alert on voucher editor. Removed as it was not real security — PHP session check already handles authentication
- **Original MikhMon version check** from `settings/sessions.php` — removed check that fetched version from original MikhMon GitHub repo

### 🔄 Changed
- **Ping test** now works on all domains and local installations
- **Session name validator** (`_0xdf1e`) deobfuscated and updated — reserved names now include `mikhmon-ce` variants
- **Highcharts tooltip** (`_0x2f7f`) in `traffic/trafficmonitor.php` and `dashboard/home.php` deobfuscated — tooltip now shows `MikhMon CE Traffic Monitor`
- **Interface selector** (`_0x381f`, `_0xe05e`) in `traffic/trafficmonitor.php` deobfuscated
- **Print button handler** (`_0x7baa`) in `hotspot/userbyname.php` deobfuscated
- **CodeMirror editor init** (`_0x5b73`) in `settings/vouchereditor.php` deobfuscated
- **idleTimer()** in `js/mikhmon.js` rewritten cleanly — session timeout functionality fully preserved

### 🔄 Changed — Branding
- All `MIKHMON` references in codebase updated to `MikhMon CE`
- `Mikhmon Traffic Monitor` tooltip updated to `MikhMon CE Traffic Monitor`

---

## [1.2.0]

### ✨ Added
- New MikhMon CE branded server launcher (`MikhMonCE_Server.exe`) built with AutoIt — open source and community maintainable
- Launcher source code available in `launcher/` folder for transparency and contributions
- Added `launcher/README.md` with compilation instructions

### 🔄 Changed
- PHP updates no longer require file renaming — just extract the new PHP zip and go
- Server auto-starts on launch and minimizes to system tray when closed
- Tray icon with right-click menu: Show, Open MikhMon, Stop Server, Exit
- Replaced original `MikhmonServer.exe` with new branded `MikhMonCE_Server.exe`
- Windows Bundle now uses standard `php.exe` instead of renamed `m-php.exe`

---

## [1.1.0]

### ✨ Added
- Windows Bundle (`MikhMonCE-Windows-v1.1.zip`) — includes everything needed for Windows users
- Bundled PHP 8.3 built-in server — no Laragon, XAMPP, or any other software needed
- Pre-configured `php.ini` with all required extensions enabled for MikhMon CE

### 📝 Notes
- No changes to core MikhMon CE functionality from v1.0.0
- Users already running v1.0.0 on Laragon or another web server do not need to update
- Windows Bundle is an additional installation option only

---

## [1.0.0]
> First stable public release of MikhMon CE — a community fork of MikhMon by Laksamadi Guko (github.com/laksa19/mikhmonv3).

### 🔧 Fixed — PHP 8.x Compatibility
- `socket_set_timeout()` replaced with `stream_set_timeout()`
- `socket_get_status()` replaced with `stream_get_meta_data()`
- `is_resource()` updated for PHP 8 stream objects
- `implode()` missing separator argument fixed
- Deprecated string interpolation fixed across multiple files (`"$arr[$i]"` → `"{$arr[$i]}"`)
- `var` class properties changed to `public`

### 🔄 Changed — RouterOS 7.x Compatibility
- Added automatic ROS6/ROS7 date format detection (`apr/08/2026` vs `2026-04-08`)
- Added automatic ROS6/ROS7 duration format detection (`3h15m` vs `03:15:00`)
- Updated profile on-login scripts for ROS7 scheduler compatibility
- Updated background scheduler to parse both ROS6 and ROS7 date formats
- All uptime and session-time displays work correctly on both ROS versions

### 🔄 Changed — Branding
- Rebranded to MikhMon CE (Community Edition)
- Updated About page with credits and changelog
- Default login: `admin` / `admin` — change immediately after first login
