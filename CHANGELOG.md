# Changelog

## [4.1.5] - 2026-12-22

> **Wallet release (delta from v4.1.4):** one extension bind carries Mainnet and Testnet4. Scanning the Chrome “Review on your phone” QR opens co-sign, including a large animated code. Home, Receive, and Send sit on the shared slate-and-teal theme, sent amounts stay Bitcoin orange, and the Device tab shows the wallet dashboard without an extra tap. Switching the tab bar to Docked applies immediately.

### Added
- **Both networks in one bind** — Bind Extension builds one response QR with the phone’s current network in `d` and the other network in `dn`. Mainnet carries `xpub` descriptors and Testnet4 carries `tpub` descriptors. An older extension still reads only `d`. If the other network cannot be derived, the current network still binds.
- **Review on your phone** — Home Scan and the Send scanner read the Chrome handoff. A short payment is one QR. A large UTXO set arrives as animated `ur:bytes` frames and reassembles before co-sign opens. The recipient, amount, and fee are the ones in the QR.

### Changed
- **Home** — the balance stays one line and shrinks to fit. Transaction status stays on one line until text is enlarged, then it stacks. Eye, unit, Max, fee chips, and Send/Cancel meet a 48 dp touch target on Android. Cached balances ease in over 1.6 seconds, and that motion stops when Reduce Motion is on.
- **Receive** — the address is selectable text that wraps. One explorer action remains. If that open fails, the notice says to copy the address. The close control is 48 by 48.
- **Send** — the amount field stays 48 dp tall. The Send/Cancel footer clears the bottom safe area, and the form can still scroll to the fields while the keyboard is open.
- **Theme** — light and dark use the extension slate and teal. Sent amounts are deepened Bitcoin orange on light (`#B45309`) and Bitcoin orange on dark (`#F7931A`). Received amounts stay green. Send, Receive, modal, and Share fills are deepened just enough that white labels stay readable.
- **Device** — Wallet information and Capabilities stay on screen as a dashboard: identity, signing setup, and connections. DKLs23 reuses descriptors already on the device and names a missing watch-only descriptor before bind starts.
- **Tab bar** — choosing Docked remounts the bar, so the new menu style applies without restarting the app.

### Fixed
- **Extension send scan** — a Chrome handoff no longer dies as an unrecognized frame. Pipe payloads are decoded before a plain-address guess, and the address is checked on the network named in the QR.
- **DKLs23 bind** — descriptor routing follows the active backend. A missing descriptor is named at both bind entry points instead of failing later in the handoff.

### Technical Details
- **Bind QR**: `utils/extensionBind.ts` (`descriptorsForBothNetworks`, payload `{ t:'boldbind', v:2, r, d, dn }`). `screens/WalletHome.tsx` and `components/KeyshareInfoContent.tsx` encode both sets. Spec v2 `r` stays the pubkey-only XOR ciphertext. No master chaincode is added.
- **Send handoff**: `utils/sendQrScan.ts`, `screens/WalletHome.tsx`, `screens/SendBitcoinModal.tsx`. Continuous scan reassembles `ur:bytes`. A v5 pipe (`address|amount|fee|…`, 3–9 fields) calls `onExtensionSendHandoff` and opens the co-sign transport.
- **Home, Receive, Send**: `screens/WalletHome.tsx`, `screens/ReceiveModal.tsx`, `screens/SendBitcoinModal.tsx`, `components/TransactionList.tsx`, `components/WalletSkeleton.tsx`, `components/Styles.tsx`. Pilot coverage is in `__tests__/receiveModalPilot.test.tsx`, `__tests__/sendBitcoinModalPilot.test.tsx`, and `__tests__/transactionListPilot.test.tsx`.
- **Theme**: `theme/themes.ts`, `theme/types.ts` (`isLight`), `theme/context.tsx`. Contrast is pinned by `__tests__/themeContrast.test.ts`.
- **Device dashboard and docked tabs**: `components/KeyshareInfoContent.tsx`, `components/FloatingTabBar.tsx`, `App.tsx`.
- **Version**: `package.json` **4.1.5**; Android **`versionCode` 78** / **`versionName` 4.1.5**; iOS build **78** / **`MARKETING_VERSION` 4.1.5**.

## [4.1.4] - 2026-11-20

> **Wallet release (delta from v4.1.3):** GrapheneOS with memory tagging on no longer dies at launch. Play no longer treats a portrait screen as required. The lock button and the floating menu share one matte glass rim, and the tab order you arrange is kept. Settings are grouped as App, Wallet, Tabs, and More. The sideload APK is arm64-only, and 32-bit Android phones are no longer supported. A finished airgap QR imports, and that restore opens the wallet home.

### Added
- **Tab order** — long-press a tab, then drag it, to reorder the tabs that are switched on. That order is saved. A tab you switch off keeps its place and shows up there again when you switch it back on.

### Changed
- **Airgap QR** — a new code opens on Fast. The QR fills the screen as a black-on-white square with a square white margin. The scan mark sits beside the title. Under that, the frame count stands alone, then “A couple of minutes is normal.” and “Fountain can finish before every frame.” Restart and Speed stay at the bottom, above the Android navigation bar. Dark mode styles that chrome and leaves the code itself black on white. The screen stays awake while the QR is showing.
- **Fingerprint** — the shield keeps its white field and black mark. The color next to it comes from the fingerprint and stays a mid tone, so the mark stays readable when that color would have matched a tint.
- **Airgap scan** — the scanner shows one progress bar. The frame count is on the left and the percent is on the right, on iOS and on the Android camera screen.
- **Lock button** — the floating lock control is a matte glass circle, the same glaze as the floating menu: a light frost, a faint sheen, and no drop shadow. The rim is 1.25 pt in light mode and 1 pt in dark mode. The button is a little larger and sits farther from the screen edge.
- **Floating menu** — the pill uses that same matte glaze and the same rim. The glass sits on the inside edge of the stroke, so the corners stay filled.
- **Headers** — Keyshare info, Wallet Settings, and PSBT no longer show the top header, and their content starts under the status bar. Play, UTXOs, and Addresses show Connected or Disconnected in the center, with the provider count when connected. Tapping that label still opens the provider card.
- **Provider Calls** — a call's response stays hidden until you tap Response.
- **Auto lock** — the Auto lock section uses the same locker icon as the lock button.
- **Play device catalog** — `android:screenOrientation="portrait"` was implying `android.hardware.screen.portrait` required. That feature is now optional, so phones stay portrait and ChromeOS, XR, and landscape-only devices stay eligible.
- **Wallet Settings** — the tabs are App, Wallet, Tabs, and More. App keeps appearance, lock, and the updater. Wallet holds Keyshare, ceremony notices, address type, network providers, storage, relays, Branta, and HD options. Tabs holds the menu style and which screens appear in the bar. More holds Legal, About, and Developer Mode, still unlocked by tapping the build number. A section title shows a short status when one is clear, such as On, Off, the theme, or the app icon.
- **Branta** — the section leads with who you're paying. A Branta QR can show the shop name and logo, and the switch is Verify shop names. Other address QRs stay the same, and the lookup stays off until you turn it on.
- **Sideload APK** — the release APK is 64-bit ARM only, about 53 MB instead of about 133 MB, the same set Play already ships. 32-bit Android phones are no longer supported. They are not secure enough for a modern wallet: the kernel, the chipset, and the manufacturer's update policy leave them behind even a modest 64-bit phone.
- **Docs** — the README is one page: duo and trio, dice rolls, the Branta shop-name check, the arm64 APK next to the store links, and short build and recovery pointers. A new machine guide pins Node 22.23.4, Go 1.27.4, and Android SDK 36, and says the default APK does not install on an x86_64 emulator.

### Fixed
- **Airgap import** — a finished scan showed “Failed to import the file” because the QR did not contain the backup. Default, Medium, and Fast now carry the same backup bytes, and a completed scan imports. Show Airgap QR asks to authenticate once. A successful import confirms with a toast and opens the wallet home. Leaving for the camera no longer drops that restore onto the lock screen.
- **Start phone after key generation** — the phone that shows Start Key Generation no longer waits about 30 seconds after the other phones have already finished.
- **Restore taps** — Restore Existing Wallet and Restore via Airgap QR no longer wait on encrypted storage before the picker or the PIN screen opens.
- **GrapheneOS memory tagging** — opening the wallet on GrapheneOS with memory tagging on died with `SIGSEGV` / `SEGV_MTESERR`. Go 1.26's `C.GoString` reads 16 bytes before a C string on android/arm64. Bridge strings are now copied with `strnlen` and `GoBytes`, and native builds use Go **1.27.4**, whose runtime does not do that read. Compatibility mode is not required for this crash.
- **F-Droid bundle** — the release JavaScript bundle stopped on the first PNG because Metro was forced onto image-size 2.1.0, which does not accept a file path. Metro 0.83.8 measures the images itself.

### Technical Details
- **GrapheneOS MTE**: `BBMTLib/bbmtmobile/validate.go`. Toolchain pin `go1.27.4` in `BBMTLib/go.mod`, Dockerfiles, and CI. `verify-native-artifacts.sh` floor is 1.27.4. `build-dkls.sh` clears a stale `GOROOT` so a Homebrew Go tree cannot leave the previous `.so` in place. Android and iOS natives are rebuilt locally and are not committed.
- **Play portrait feature**: `android/app/src/main/AndroidManifest.xml`, `android/scripts/check-play-manifest.sh`, `__tests__/playConsoleManifest.test.ts`.
- **Glass and tab order**: `components/FloatingTabBar.tsx`, `App.tsx`, `services/navMenuStore.ts`, `services/repositories/AppConfigRepository.ts` (`nav_menu_order`). Disabled tabs stay in the stored list; a reorder writes only the tabs that are on, back into their existing slots. iOS uses a thin material blur; Android uses the same frost without blur, so elevation does not paint a square rim.
- **Headers and Calls**: `App.tsx` (`headerShown: false` on Device, PSBT, Settings), `components/KeyshareInfoContent.tsx`, `screens/WalletSettings.tsx`, `screens/PSBTScreen.tsx`, `components/Header.tsx`, `screens/MempoolPlaygroundScreen.tsx`, `screens/UtxosScreen.tsx`, `screens/AddressesScreen.tsx`, `components/HeaderProviderCard.tsx`.
- **Settings grouping**: `screens/WalletSettings.tsx`. Deep links `expandSection: 'backup'` and `'advanced'` still open Keyshare and Network Providers. Developer Mode scrolls into view on More after the build number unlocks it.
- **APK ABIs**: `android/app/build.gradle` (`playPackagedAbis` default `arm64-v8a`, re-applied after the React Native plugin appends ABIs) and `android/gradle.properties` (`reactNativeArchitectures=arm64-v8a`). `android/release.sh` passes the same flags. The native stamp still requires `arm64-v8a`, `armeabi-v7a`, and `x86_64` on disk. Fat APK: `-PplayAbi=arm64-v8a,armeabi-v7a,x86_64 -PreactNativeArchitectures=arm64-v8a,armeabi-v7a,x86_64`.
- **Install docs**: `README.md`, `docs/DEV-SETUP.md`, `RELEASE.md`, `BBMTLib/README.md`. The README download note matches the arm64-only APK. Manual builds pin Node 22.23.4 and Go 1.27.4. Recovery points at `BBMTLib/RECOVER.md`. The removed `BBMTLib/docs/DKLS_MOBILE.md` link is gone.
- **Airgap QR**: `utils/urBytesQr.ts` encodes the bytes after `BW2$` and restores that prefix before import. Fast is `UR_AIRGAP_DEFAULT_SPEED`. `components/AirgapKeyshareExportModal.tsx` is the full-screen publisher. The title uses `assets/scan-icon.png`, and the frame count plus the two hints sit in their own block under it. `services/screenAwake.ts` toggles the existing idle-timer flag without starting MPC keep-alive. `services/airgapImportSession.ts` holds auto-lock while the camera activity is up. `services/keyshareImport.ts` (`landOn: 'wallet-home'`) opens MainTabs and starts indexing on `https://mempool.space/api`. `components/QRScannerHud.tsx` and the ZXing patch `patches/rn-barcode-zxing-scan+1.0.4.patch` draw the frame/percent bar.
- **Fingerprint band**: `utils/fingerprintPillColors.ts` paints only the leading band at a mid luminance. `components/KeyshareInfoContent.tsx` leaves `assets/id-icon.png` untinted.
- **Post-DKG wait**: `BBMTLib/tss/nostrtransport/pump.go` replays `keygen-groupkey` events that arrived before the collector was registered.
- **Encrypted storage**: `android/.../SecureStorage.kt` keeps one `EncryptedSharedPreferences` instance for the process. A failed open is not cached.
- **F-Droid bundle**: `package.json` overrides the Metro packages to **0.83.8**. The `image-size` override is removed. Metro reads each PNG and records its size without that package.
- **Version**: `package.json` **4.1.4**; Android **`versionCode` 77** / **`versionName` 4.1.4**; iOS build **77** / **`MARKETING_VERSION` 4.1.4**.

## [4.1.3] - 2026-11-17

> **Wallet release (delta from v4.1.2):** new-wallet setup is one stepped screen. Signing, restore, and co-sign pairing are unchanged.

### Changed
- **New wallet setup** — Setup New Wallet opens one screen, New Wallet Setup, instead of the MPC signing stack, device-count, and pairing-method modals. Three steps stay on the page and only the active step is open: how many phones, how they connect, and the signing stack (DKLs23 unless you change it). Duo needs both phones for every spend; Trio lets any two of three approve. Local Wi‑Fi or hotspot setup stays on the local network, and Nostr cannot be added later. Nostr works over the internet and on the local network. Previous and Next move between steps. Continue still starts Devices Pairing or Nostr Connect with the same mode, transport, and backend. Restore, legal acceptance, and co-sign pairing are unchanged.

### Technical Details
- **New wallet setup**: `screens/WalletSetupScreen.tsx`, `screens/ShowcaseScreen.tsx`, `App.tsx`. Jest collects `*.test.*` only, stubs toast/haptics/encrypted storage, and the ceremony-auth and mempool-health suites match the current silent SIGN mints and traced tip-hash probe.
- **Version**: `package.json` **4.1.3**; Android **`versionCode` 75** / **`versionName` 4.1.3**; iOS build **75** / **`MARKETING_VERSION` 4.1.3**.

## [4.1.2] - 2026-11-15

> **Wallet release (delta from v4.1.1):** speed up or cancel a stuck send, indexing that no longer blocks the wallet, provider lists that follow the live host catalog, and Branta SDK 4.2.0. GG18 keyshares keep working — no forced migration.

### Added
- **Speed up and Cancel** — an unconfirmed wallet send can be replaced from its details. Speed up keeps the recipient and the amount and raises the fee (from change, or from one extra confirmed coin when change cannot cover it). A one-output send back to your own wallet takes the higher fee from that output. Cancel replaces the payment and returns the funds to the wallet. The fee sheet uses the same chips and slider as Send, in light and dark, and the fee shown is the fee that is signed. Cancel uses the danger color. The replacement goes through the existing LAN or Nostr send ceremony. If the original confirms first it stays in history; otherwise the higher-fee replacement stays and the stuck row leaves the list. The other phone hides the conflicting row from the inputs it signed.
- **Indexing on the home cache indicator** — address discovery no longer opens a blocking dialog. Receive, Settings (network, address type, Clear Cache), and the scan after a keyshare import report progress on the wallet home indicator and can be cancelled. The wallet stays usable while a scan waits for a connection.

### Changed
- **Branta SDK 4.2.0** — send-side lookup uses `verify()` with status handling: show the merchant card on `match` (pay the `matchedDestinations` bitcoin address), stay silent on `unknown`, warn and clear the prefilled address on `tampered`, and notice the user on `incomplete` (offline / 5xx / crypto unavailable) only for Branta-verifiable inputs (ZK params or derived-key rails). Plain address scans stay silent offline. The opt-in Branta setting and history labels are unchanged.
- **Live mempool host lists** — the Settings default-providers action loads `MAINNET.md` and `TESTNET4.md` from `raw.githubusercontent.com/BoldBitcoinWallet/mempool-space-hosts/refs/heads/main`. A failed fetch keeps the built-in lists. Nostr relays stay pinned to the reviewed commit. A dedicated testnet host (name starting with `testnet`) maps to `/api`; other hosts map to `/testnet4/api`.
- **Header provider pill** — the count and host follow the wallet network. Testnet no longer shows the mainnet provider list.

### Fixed
- **Go toolchain 1.26.11** — `govulncheck` failed on Go 1.26.10 because **GO-2026-6859 / CVE-2026-97054** (`net/http` MaxBytesReader header race) is reachable through the LAN and Nostr HTTP call sites. CI, `BBMTLib/go.mod`, the Dockerfiles, and the native-artifact floor now pin 1.26.11. Go 1.26.11 also rejects `#cgo` `-l:liblibtss_ffi.a`; CI rewrites that flag to `-Wl,-Bstatic -llibtss_ffi -Wl,-Bdynamic` so the link stays on `liblibtss_ffi.a` (a plain `-llibtss_ffi` loads the `.so` and the test binary cannot start). Android/Linux build scripts do the same. Native libraries are rebuilt locally and are not committed; the next release build must be Go 1.26.11 or `verify-native-artifacts.sh` fails.
- **Branta merchant card on Hermes** — React Native Hermes has no `TextDecoder` (and some builds omit `btoa`/`atob`). SDK 4.x decrypt then threw and `verify()` returned `unknown`, so the merchant name and logo never appeared. `polyfills.js` supplies those globals before the SDK loads, on iOS and Android. Bold does not wait on the upstream Branta fallback (https://github.com/BrantaOps/branta-js/pull/107).
- A confirmed payment stays in history when it wins a replace-by-fee race, and a lagging mempool host cannot hide the higher-fee replacement. Replaced rows leave the pending-address sync set. Unconfirmed children of a replaced transaction are hidden with it.
- The replacement fee uses the fee the transaction actually paid (inputs minus outputs), including dust that was absorbed, so the minimum is not understated.

### Technical Details
- **Speed up / Cancel**: `services/rbfBuilder.ts`, `components/RbfModal.tsx`, `components/TransactionDetailsModal.tsx`, `services/repositories/TransactionRepository.ts` (`replaced_by_txid`), `services/sync/TransactionSyncer.ts`, `screens/MobilesPairing.tsx`, `screens/MobileNostrPairing.tsx`, `screens/WalletHome.tsx`. Go `buildSpendTx` in `BBMTLib/tss/btc.go` is shared by the LAN and Nostr senders (BIP125 sequence, dust change absorbed). Native libraries are rebuilt locally and are not committed.
- **Indexing**: `services/sync/walletIndexingSession.ts`. `components/RestoringIndexesModal.tsx` removed.
- **Host lists / header**: `utils.js` (`MEMPOOL_HOSTS_MAIN`), `services/mempoolProvidersStore.ts`, `components/Header.tsx`, `components/HeaderProviderCard.tsx`.
- **Branta**: `@branta-ops/branta` **4.2.0**, `services/BrantaService.ts`, `screens/SendBitcoinModal.tsx`, `polyfills.js`.
- **Version**: `package.json` **4.1.2**; Android **`versionCode` 73** / **`versionName` 4.1.2**; iOS build **73** / **`MARKETING_VERSION` 4.1.2**.

## [4.1.1] - 2026-10-27

> **Security + wallet release (delta from v4.1.0):** audit remediations (native keyshare crypto, ceremony tokens, LAN/Nostr transport), Testnet4 with the same provider checklist as mainnet, smarter sync, provider Calls card, send fee chips+slider, steadier transaction details, and bounded broadcast. GG18 keyshares keep working — no forced migration.

### Security

**Cryptographic storage**
- Backup files are encrypted with AES-256-GCM + Argon2id (per-file random salt) in a versioned format; legacy CBC backups import once and re-export in the new format.
- Keyshares are held natively and stored in a device-bound encrypted envelope; plaintext share material no longer crosses the JS bridge on persist, import-decrypt, or read.
- iOS keyshare items use `WhenPasscodeSetThisDeviceOnly`; ceremonies require an OS biometric/device-credential prompt via the per-ceremony token mint (per-read Keychain biometry is not used — it would break background reads).
- Backup import verifies the file's `pub_key` against the share's group key and ciphersuite before accepting it.

**Bridge authorization**
- All 25 sensitive bridge methods require a per-ceremony token (≤10 min, start-bound, operation-class bound, minted via OS prompt, revoked on cancel).
- PSBT signing and BTC sends display a fused native confirmation sheet (parsed natively in Go for PSBTs, canonicalized for sends) and mint a content-bound sign token (`CEREMONY_PSBT_MISMATCH` / `CEREMONY_SEND_MISMATCH` + session revocation on any swap or unbound token).
- GG18 signing and setup are token-gated like DKLs23; pre-existing GG18 keyshares continue to route and sign.
- Backup export requires the full 5-rule password policy.
- Copying a full keyshare to the clipboard is removed; only metadata (npub / pub_key / suite) can be copied.
- The pairing `nsec` is cleared from JS state after setup finalize.
- Client-side device-integrity signals (root/jailbreak/Frida/emulator) warn and require confirmation before extractive actions (backup export, airgap export, wallet delete, keyshare inspect) while failing open when unknown.
- Quotes marquee WebView is locked to `originWhitelist: ['about:blank']` with file access disabled.

**Transport & protocol**
- LAN padding oracle closed (uniform reject outcome on all failure classes).
- Trio LAN keygen replaces the public `sha256(sessionID + "," + masterHost)` derivation with SAS-authenticated P-256 ECDH + a Burmester-Desmedt ring round (`XOR` invariant check) and a 6-digit compare code across all 3 devices (`TRIO_PEER_OUTDATED` fail-closed on pre-ECDH peers; trio signing already uses ECIES).
- Post-DKG group-key unanimity check across DKLs23 and GG18 (LAN + Nostr) aborts setup (`DKG_GROUP_KEY_MISMATCH`) before persisting if peers derive divergent group keys, while allowing mixed-version ceremonies with older peers.
- Relay HTTP calls have bounded timeouts (5 s poll / 10 s unary).
- ECIES library bumped to v2.0.8 — fixes invalid-curve key recovery GO-2023-2380.
- DKLs LAN messages now carry a verified payload tag.

**Input validation & fee bounds**
- Every bridge method validates nil/length/encoding; Go panics surface as typed errors, never crashes.
- `fetchData` fails closed on error instead of resolving empty.
- Shared files arriving via SEND/VIEW are size-capped at 1 MiB with a typed reject.
- Mempool fee rates are capped at `10,000 sat/vB` (`MaxFeeRateSatVB`, skipping absurd endpoint tiers) and total fee is bounded against the payment amount.
- Dynamic mempool host and Nostr relay lists are pinned to reviewed commit `90a154c7` (2026-10-26, signed; was `b94706d4`) with 64 KiB / 32-entry bounds and strict `https:`/`wss:` hostname validation. `MAINNET.md` is mempool.space, ninja, emzy, strategy, benpool, guide, and metaplanet (orangefren removed). `TESTNET4.md` is those hosts except emzy. `NOSTR.md` stays on `b94706d4`. Fallbacks remain `https://mempool.space/api` and `https://mempool.space/testnet4/api`.

**Build and supply chain**
- Native library rebuilt with Go 1.26.10 — fixes the forged-certificate CVE in the shipped binary; the shipped v4.1.0 Android and iOS builds both contained Go 1.26.0.
- Node toolchain moved from EOL 20.x to 22.23.4.
- `.sha256` / `.asc` for release artifacts are produced manually on the GitHub release page (no automation).
- `verify-native-artifacts.sh` fails verification if any native artifact is below Go 1.26.10, gradle fails fast on a stale prebuilt `libdkls_jni.so`, and CI runs a `govulncheck` gate on `BBMTLib`.
- Unused `axios` dependency removed (35 advisories against an unreachable package eliminated).
- Android production signing helpers (`generate-signed-bundle.sh`, `signed-release.sh`) and `BUILD-SECRETS.md` are untracked; release passwords stay in the environment only.

### Added
- **Testnet4 provider checklist** — testnet uses the same enable/disable/custom host editor as mainnet. Mainnet and testnet stay in separate stores and never share a failover pool. A testnet URL must already contain `/testnet4` (`https://host/testnet4` → `…/testnet4/api`; bare host or mainnet `/api` rejected). Setup and Settings both use the editor; at least one endpoint stays on.
- **Provider Calls card** — the header provider pill opens Status / Providers / Calls. Calls shows method, source, status, duration, full host+path, and a longer body preview. Status explains that offline sandbox makes no internet calls.

### Changed
- `SessionKeyHex` removed — the field was cryptographically inert.
- Cancel is exact-session only (no prefix matching, no 15-minute poison window).
- Fresh random session IDs per ceremony; no stale-state reuse after process death (freshness-by-construction; no persisted epoch).
- **Testnet3 → Testnet4** — chain params, address prefixes, and default port 48333; canonical endpoint `https://mempool.space/testnet4/api`. Legacy `testnet` / `testnet3` keys and stored provider URLs normalize to `testnet4` on read; v2 address/UTXO cache rows keyed under `testnet3` are purged on first launch. Regtest and mainnet unchanged.
- **Undocked bottom menu** — floating pill overlays full-height screens, width hugs icons, centered. Tab scrolls add clearance (pill height, home-indicator inset, 20px). Selected/pressed use a circle when floating and a rounded rectangle when docked. Docked bar stays full width.
- **Wallet Settings** — App, Wallet, Features, and Info in a browser-style strip; only the selected group’s sections show. Menu (docked or floating) under App. Features holds Wallet, UTXOs, Addresses, PSBT, and Mempool.
- **Smarter address sync** — refresh covers used receive/change, current receive and next change slot, UTXO holders, pending-tx addresses, and a forward probe of 2 unused indexes. Discovery gap is restore-only. Per-address transaction TTL skips fresh history; starts are paced even with multiple hosts.
- **Honest HD Options** — labels and one-line hints match real behavior (discovery gap, price timeout, empty-coin skip, provider timeout, other response cache, transaction sync TTL). Dead Min scan index removed. Unset provider timeout defaults to 12s.
- **Send fee controls** — fee only via Eco / 1hr / 30m / Priority chips and the fee-rate slider (no Custom pill, no sat/vB text field). When amount + fee exceeds spendable balance, send amount shrinks carefully and never jumps back up when fee drops.
- **Transaction details** — receipt layout; compact diagram stays under the title; scrolling lifts a straight details sheet over it (no mid-scroll resize flicker). Compact status captions under the track removed. On the chain shows the full transaction id. Addresses, paths, ids, and row amounts use JetBrains Mono; hero amount stays Inter. UTXO details **Explorer** button matches the same secondary style.
- **Shared receive pin** — a shared receive address stays in the active refresh set until first use.

### Fixed
- Log redaction markers print a literal `<redacted>` instead of HTML-escaped text.
- Android Keystore AES-GCM envelope uses the provider-generated IV (caller-supplied IVs are rejected by Keystore).
- Legacy GG18 keyshares route and sign under the token model.
- **Airgap QR import spinner** — ceremony starts only after the welcome screen is active again (Android camera activity resumed, or iOS scanner modal closed). If the prompt never returns, the spinner clears after 90 seconds. Decrypt still runs only after authentication succeeds.
- **Shared file and open-in import** — keyshare/PSBT from Telegram, WhatsApp, Files, etc. follows the same path on iOS and Android. Android copies the sender `content://` grant only after resume; iOS uses the sender name or sniffs bytes when the temp path has no `.share` / `.psbt`. Photos, video, PDF, and zip ignored. Password sheet opens before the file is read. `boldwallet://import-keyshare` still wakes a share-extension copy.
- **Broadcast hang** — Signed Transaction Broadcast no longer spins forever. Go mempool HTTP has a 15s timeout; JS races a max wait with a countdown and Cancel (a late success still lands).
- **Change index on restart** — next change slot reconciles so a broadcast never reuses a change address that already went out.
- **Mempool deposit looking confirmed** — tip-height poll no longer paints a pending deposit as confirmed when the parent chip is still pending.

### Technical Details
- **Testnet providers / host pin**: `services/mempoolProvidersStore.ts`, `mempoolApiBase.ts`, `MempoolClient.ts`, `screens/UserPreferenceScreen.tsx`, `screens/WalletSettings.tsx`, `components/MempoolProvidersEditor.tsx`, `utils.js` (`MEMPOOL_HOSTS_COMMIT` → `90a154c7`).
- **Import resume / share staging**: `utils/airgapHostResume.ts`, `IncomingShareHandler.tsx`, `BBMTLibNativeModule.kt` (`runWhenHostResumed`), `IncomingShareResolver.kt`, `MainActivity.kt`, share extension storage. See `docs/deep-links/README.md`.
- **Floating clearance / settings tabs**: `useFloatingScrollPadding` in `FloatingTabBar.tsx`; `screens/WalletSettings.tsx`.
- **Active sync / HD Options**: `WalletService.getActiveAddressesWithPaths`, syncer pacing, `HdOptionsConfig.ts`.
- **Provider Calls / send fee**: `HeaderProviderCard.tsx`, `mempoolRequestLog.ts`, `SendBitcoinModal.tsx`, `FeeRateSlider.tsx`, `utxoCoinControl.ts` (`clampSendAmountSats`).
- **Transaction details sheet**: `TransactionDetailsModal.tsx`, `TransactionVisualizer.tsx`, `Styles.tsx`, `UtxoDetailsModal.tsx`.
- **Broadcast bound wait**: `BBMTLib/tss/mempool_http_trace.go`, `BBMTLib/tss/btc.go`, `SignedTxBroadcastModal.tsx`.
- **Change / receive pin**: wallet repositories / `WalletService`; `__tests__/changeIndexReconcile.test.ts`, `__tests__/pinnedActiveAddresses.test.ts`.
- **Trio ECDH / group-key check**: `BBMTLib/tss/trio_ecdh.go`, `BBMTLib/tss/nostrtransport/groupkey_check.go`, related DKLs checks.
- **Lint**: root `tsconfig.json` excludes `libtss`; app TypeScript/ESLint clean without intentional runtime changes.

## [4.1.0] - 2026-09-28

> **Feature release:** wallet setup can derive its master chaincode from physical dice rolls instead of any phone's random generator. Roll real dice, enter the same sequence on every ceremony phone, and the sequence — not a device RNG — becomes the master chaincode. Full story: `docs/DICE_USER_GUIDE.md`; byte-level format: `docs/DICE_CHAINCODE_SPEC.md`.

### Added
- **Dice-rolls setup entropy** — on each phone, open **Use dice rolls** before setup starts. Choose D6 (100 rolls: 5 dice × 20 throws), D20 (60 rolls), or a coin (256 flips), then enter that sequence on every phone in the same order (type, paste, or scan the other phone's QR in the same room — the QR never goes over Wi-Fi or Nostr). Read the short code aloud: it must match on all phones, and the app's `dice_` check stops setup if any phone's sequence differs. A different sequence, or dice on only some phones, aborts the ceremony. Skipping dice leaves setup exactly as before.
- **Dice setup UI** — `DiceEntropySheet` (roll entry + receipt via `DiceReceipt`), `DeviceEntropyPill` on ceremony screens, `EntropyInfoCard`, and `KeygenFinalizePanel` for the finalize step. Setup flows on Showcase, LAN pairing (`MobilesPairing`), and Nostr pairing (`MobileNostrPairing`) carry the dice session through to the MPC ceremony.
- **Dice chaincode derivation** — phones exchange dice commitments and `dice_` checksum tags (`services/diceSession.ts`); any mismatch aborts before MPC starts, then the agreed sequence becomes the master chaincode (Go: `BBMTLib/tss/dice_chaincode.go`). Covered by `diceCrosscheck`, `diceEntropy`, and `diceHardening` test suites (commit parsing, checksum matching, bias/format validation, derivation).
- **Ceremony docs** — `docs/DICE_USER_GUIDE.md` (rules: film the ceremony if you want an audit trail, no cloud keyboard, write rolls on paper, never share the raw rolls), `docs/DICE_CHAINCODE_SPEC.md`, and `docs/SECURITY_AUDIT.md` §7. Note: account descriptors (e.g. Sparrow) contain the account chaincode, not the master chaincode.

### Changed
- **Pairing screens reworked for dice setup** — `ShowcaseScreen`, `MobilesPairing`, and `MobileNostrPairing` thread the dice session (and its short-code check) through wallet creation; `walletSetupOrchestrator` finalizes with the dice-derived chaincode when dice were used.
- **Log redaction helper** — `services/logRedact.ts` scrubs secret-shaped values before they reach console output during ceremonies.

## [4.0.7] - 2026-08-28

> **Patch release:** LAN signing party-resolution fix plus pairing transport polish. A duo joiner whose stored committee order differed could resolve the wrong signer ID; the committee is now always persisted as `KeyShare1,KeyShare2`, and `KeyShareN` maps to DKG id N regardless of stored order.

### Fixed
- **LAN keysign party IDs** — `KeyShareN` resolves to DKG id N (the number in the moniker), not to its position in the persisted committee array; LAN setup persists the committee as `KeyShare1,KeyShare2` on both devices so stored order can no longer skew signer resolution. Regression coverage: `party_test`, `signing_resolve_test`, `lanMpcSetup` tests.

### Changed
- **Pairing transport selector** — QR transport (static/animated) fails soft: an unrenderable or oversized QR shows "Continue with Local or Nostr" instead of a dead end. Retry copy shortened to "Open Bold to retry." (the force-close warning is removed).

## [4.0.6] - 2026-08-25

> **Patch release:** Explorer traffic is now observable as a slow/fail hint instead of silent hangs; Send no longer treats a timeout as a zero balance. Mempool REST hosts are a checkable list (like Nostr relays) with ranked failover over enabled URLs only; the header shows `host +N` when a pool is active. A keyshare can move airgap via encrypted animated QR (Settings two-step PIN-then-QR export, Welcome restore) locked with a CSPRNG 6-digit PIN. Dimmed modals use a shared frosted glass blur backdrop. Android Play packaging is camera/GPS-optional, LAN pairing uses Nearby Wi-Fi on Android 13+, and sharing a keyshare from WhatsApp/Telegram actually opens Bold. Branta merchant verify is **opt-in (default off)** with SDK **3.2.1** address-mismatch / tamper detection; history shows the merchant name (not “Paying undefined”). MPC on LAN/Nostr queues round payloads so a fast peer cannot poison the current round, and pairing shows a live connection-quality chip. Home-screen camouflage uses bundled launcher identities (QuickCalc, Notes, Weather, Files) without duplicating the Bold tile; settings show the real launcher artwork, and when camouflage is on the lock screen hides Bold branding.

### Added
- **Glass modal backdrops** — dimmed RN Modals share `GlassModalOverlay` (native blur via `@sbaiahmed1/react-native-blur` + lighter `modalBackdropGlass` tint). Centered cards and bottom sheets (Legal, Currency, Entropy, Airgap export) both frost the screen behind a sharp card; tap-outside dismiss stays where it already existed; MPC progress modals stay non-dismissible. Camera/scanner full-screens stay opaque black.
- **UTXO details + tags** — tapping a coin on the UTXOs tab opens a details sheet (amount in BTC/sats, path, explorer). Optional **tag** sits at the top of the sheet (`e.g. savings, cold-storage`): **2–64** ASCII letters/digits/`_`/`-` only; empty clears. Save closes the modal with a toast; autocomplete shows compact chips only while typing (not on empty focus). List chips use navy on light and teal on dark so they stay readable. Tags are stored by outpoint so a UTXO resync cannot wipe them.
- **Send coin control** — when the UTXOs tab is enabled, Available Balance opens a checklist of coins (tag + `abcd~wxyz@vout` / short address). Amount + fee cannot exceed the checked total; only those UTXOs are passed into fee estimate, spending hash, QR, and MPC. Unchecked coins are not spent. Default Send (no checks) is unchanged.
- **Provider health + offline sandbox** — header mempool pill shows a theme-aware health dot (30s tip-hash probe) and toggles an in-app **online/offline** sandbox (default online). Settings → Network Providers has the same switch. Offline uses cached data and blocks Internet and LAN. **Tap to refresh** (Home / UTXOs bar, pull-to-refresh, long-press full sync) while offline opens `WalletOfflineSandboxModal` (Keep offline / Go online / ✕) instead of only a toast; Go online turns the sandbox on then runs the pending refresh.
- **QR scanner elapsed time** — continuous scanners (airgap restore, Send, PSBT) show a live elapsed chip (`12s` / `1:05`) on the HUD and on Android’s native ZXing status line; overlay uses a glass card, corner brackets, and recovered/percent bar. Android ZXing elapsed is wall-clock from scan start (JS timers pause behind the capture activity).
- **Airgap QR keyshare** — Settings → Security (biometric-gated) is a two-step export on the glass modal: CSPRNG **6-digit PIN** first (“Eyes on these two screens only”; grouped `XXX XXX` display), then **Show QR** hides the PIN and plays an animated `ur:bytes` QR of AES-encrypted keyshare ciphertext (`sha256(PIN)` key). **Restart frames** rewinds the fountain encoder; **Speed** cycles Default (500B / 500ms) → Medium (400B / 330ms) → Fast (300B / 250ms) and restarts the QR (seqLen must match on the scanner). Welcome **Restore via Airgap QR** enters that PIN (`inputMode: pin`), then continuous-scans until the UR completes (fountain can finish before N/N) and uses the same import path as a `.share` file (`pendingRestore` indexing). File backup/restore still uses a user-chosen password.
- **Mempool health hint** — `MempoolClient` records each live HTTP attempt (cache hits ignored). Wallet Home, UTXOs, and Addresses show **Network is slow** on the cache bar when a request takes ≥3s; timeout/fail still use existing error copy. UI updates are throttled (~500ms).
- **Send balance recheck** — if the displayed balance looks empty, a live recheck that times out or fails toasts and does **not** map to 0 BTC / false “Insufficient Balance”; send still opens when coins were already on screen.
- **MPC connection quality chip** — LAN and Nostr pairing progress show Best / Medium / Low / Connecting from EWMA RTT and consecutive publish failures (pairing screens only).
- **Nostr relays editor** — settings list with per-relay enable/disable instead of a raw CSV box; at least one relay must stay on.
- **Play Console packaging** — optional camera/location/Wi-Fi `uses-feature`; English-only `resConfigs`; Play AAB can be arm64-only (`-PplayAbi`); native `SYMBOL_TABLE` debug symbols; `check:play-manifest` + copy-artifact scripts.
- **Android 13+ LAN discovery** — `NEARBY_WIFI_DEVICES` with `neverForLocation`; location perms capped at API 32; runtime prompt before NSD publish/scan (denial still best-effort).
- **Camouflage launcher presets** — settings grid of bundled home-screen identities (Bold Wallet, QuickCalc, Notes, Weather, Files); names are compile-time, ASCII, ≤12 characters. A gallery photo still cannot become the real launcher icon.
- **Camouflage PIN** — App Icon PIN toggle (default **off** on Bold). Camouflage tiles force PIN on. With PIN on (Bold or camouflage), lock screen asks for it before the OS fingerprint sheet. **3 wrong PINs** lock the pad for **30s** (fail count + until timestamp in SQLite `app_config`; survives app kill). Forgot PIN: uninstall or delete the wallet, restore the keyshare — no PIN after restore.
- **Branta opt-in** — Wallet settings **Branta** section (Off/On), last under Wallet after Security, Address Type, Network Providers, and Nostr Relays. Merchant verify is **off by default**. When off, Send treats Branta QRs as normal BIP-21, `brantaInitiated` stays false, history/details hide merchant names/checkmarks (stored labels are kept), and verified-tx backfill does not run until the user turns Branta on.
- **Navigation menu style** — Settings → App → **Menu** toggles docked (full-width tab bar) vs floating (**default**: centered bottom pill over full-height screens, max 90% width, horizontal scroll when tabs overflow). Shared 12pt corners on the pill and active item; soft elevation; light theme-aware hairline (`blackOverlay10` / `whiteOverlay12`) on the menu and lock FAB. Preference stored as `nav_menu_style`.
- **MPC keep-alive** — wallet setup and co-signing keep the process alive in the background on Android (foreground service + progress notification) and keep the screen awake on iOS with a short background task plus a complete/fail local notification. Copy no longer says “don’t leave the app”; Android can switch apps (don’t swipe Bold away), iPhone can lock but switching apps may interrupt. Camouflage identities use generic notification text. If Android notifications are denied, the ceremony modal says so and asks the user to stay on screen. iOS posts a one-shot “Return to Bold” local warning when the app backgrounds or the background task expires. Android can offer an optional Ignore Battery Optimizations prompt (skipped when camouflaged). iPhone 16.1+ can show a Lock Screen / Dynamic Island Live Activity for progress while the process is still running (display only; it does not keep MPC alive after iOS suspends the app).

- **Home refresh is one session** — tap, load, and resume pause `SyncCoordinator`, fetch active-set balance + txs (price in parallel), paint SQLite, then resume without kicking a full cycle. Coordinator no longer force-rediscovers HD on every Home start; same network updates config in place. Address HTTP concurrency is `min(3, enabledCount)` when 2+ mempool providers are enabled, otherwise 1.

- **Mempool providers checklist** — Settings → Network Providers mirrors Nostr Relays: curated hosts (GitHub `mempool-space-hosts`) with per-URL enable/disable, add/delete/paste, Defaults, and Save (at least one must stay on). Enabled URLs are the **only** failover / fee (`setFeeAPIs`) / sync pool; disabled hosts are never contacted (request URLs pointing at a disabled host are rewritten onto the enabled set). Failover order prefers recent ok rate + latency (cold hosts mid-rank, known-bad last). Setup **Validate and Proceed** exclusive-enables the typed URL (even a curated public mirror); **Skip** keeps the curated pool all on. Testnet stays locked to `mempool.space/testnet`. Header pill shows `host` or `host +N` from the enabled count (a11y includes backup count). Legacy custom `api_mainnet` migrates to exclusive-enable; stored primary always re-syncs to the first enabled URL.
- **Mempool provider Check** — Settings → Network Providers **Check** runs one tip-hash probe per listed endpoint (`GET …/blocks/tip/hash`) and updates Healthy / Slow / Unreachable on each row. Does not loop; the 30s header poller still only hits the primary. Disabled while the wallet sandbox is offline.

- **Stale fee rates** — if the fee API fails, Send can keep DB-cached rates and show a one-liner instead of blocking.
- **Broadcast Alert copy** — native `PostTx` `failed after N attempts: …` maps to short reasons (already spent, fee too low, API unreachable); HTTP still native, not MempoolClient.
- **Tx details confirmations** — tip height goes through `MempoolClient`; failure still only hides the count.
- **Pending vs confirmed visualizer** — compact track follows the parent details chip (`status.confirmed === true`); a tip-height poll no longer paints “Confirmed in block #…”.
- **Tx details visualizer collapse** — scrolling the history details sheet shrinks the compact track (status line fades, padding tightens, graphic shifts up) so amount / inputs / on-chain rows get more room; scrolling back to the top restores full height. Track (origin, cubes, block numbers) stays on screen.
- **Branta merchant on the tx list** — resolve label from the verified-payment address and any output (case-insensitive); persist label on both BIP-21 and Branta destinations; “Paying {name}” never interpolates `undefined`; logos follow light/dark without tinting the send icon.
- **Android share from chat** — broader SEND/VIEW MIME filters; copy the stream before forwarding a non-root activity; classifier peeks PSBT then media, then treats opaque chat binaries as keyshare (photos/PDFs are not).
- **Lock-screen version pill** — width hugs `vX.Y.Z • build` instead of a fixed 100pt.
- **Branta SDK 3.2.1** — after ZK decrypt, the pay-to address is checked against the BIP-21 QR address (bech32 case-insensitive); mismatch is treated as tamper and the send stays a normal BIP-21 flow.
- **App icon settings** — compact one-row preset picker (same artwork as the launcher icon) plus a single Unlock PIN row. Stored `alternative` maps to QuickCalc after upgrade. Old Bold tile may linger until the launcher refreshes (Pixel/Samsung cache).
- **Camouflage lock screen** — when a non-Bold launcher identity is selected, LoadingScreen shows that icon and name only: no Bold logo, bitcoin particles, version/update chip, manchette, or update modal. A **4-digit PIN** is required for camouflage (toggle default **off** on Bold; optional extra PIN on Bold if turned on). PIN is entered first, then the system biometric sheet. That OS sheet still shows Bold Wallet on Android/Samsung. Forgot PIN: uninstall or delete the wallet and restore the keyshare — no PIN after restore.
- **Cache bar timeout fill** — while syncing, the cache indicator fills left-to-right over the fetch timeout (Settings HD Options, default 5s), warming from accent/teal to orange to red. Success flashes green; timeout stays amber; other failures stay red. Work past the window holds full and pulses.
- **Native CSPRNG** — airgap PIN, LAN session seed, Nostr pairing nonce, and MPC attempt ids call Go `tss.SecureRandom` via `BBMTLibNativeModule.secureRandom`. JS `crypto.getRandomValues` is only the fallback.
- **Airgap export QR size** — Scan Encrypted Keyshare modal and animated QR use nearly full phone width so the other device can scan more easily.
- **Airgap export patience hint** — PIN step notes a couple of minutes of scanning and PIN + QR only (no files or SD cards); QR step repeats that a couple of minutes is normal.

### Fixed
- **Settings App Icon vs launcher** — picker follows the enabled activity-alias (and the tile that opened the app), not only stored prefs. Welcome/import no longer wipes the JS icon pref while QuickCalc stays on the home screen; wallet delete restores the Bold Wallet alias.
- **Prefs live in SQLite** — EncryptedStorage now holds only the `keyshare` blob. Display format, camouflage PIN, app icon choice, dev mode, PSBT first-visit, battery don’t-ask, and `keyshare_meta` all use `app_config` (one-time copy from leftover EncryptedStorage keys). Derived `btcPub` is no longer persisted.
- **Header provider on testnet** — pill no longer overlays the mainnet enabled pool (`host +N`); shows `mempool.space/testnet` only.
- **Network Providers health badge** — Healthy / Slow / Unreachable are filled pills (green / amber / red) with a status dot, not tinted body text. Readable on light and dark cards.
- **UTXO details modal width** — nested `KeyboardAvoidingView` under the glass overlay no longer shrink-wraps the card; overlay centers content in a full-width slot so percentage widths resolve correctly.
- **DKLs DKG/sign round mix-up** — per-sender payload FIFO so a faster peer’s next round is not fed into the current `session.Next` (LAN and Nostr).
- **False empty wallet on Send** — explorer timeout is not treated as a confirmed 0 balance.
- **Branta list title** — merchant platform from send-time Branta card now matches the history row.
- **Two launcher icons after QuickCalc** — `MainActivity` no longer exports `LAUNCHER`; only one `activity-alias` is enabled at a time (target alias first, then the others off). WhatsApp/Telegram share still opens via MainActivity VIEW/SEND filters.
- **Airgap export Restart frames button** — label is optically centered with the icon; secondary styling uses `theme.colors.secondary` and light/dark label tints instead of hardcoded gray overlay.
- **Airgap restore scanner close** — Android ZXing continuous scan stops before AES import so the camera does not stay up after the keyshare is already written; Welcome shows **Importing keyshare…**.
- **Airgap restore progress** — scanner shows recovered fragments (fountain can finish before N/N); export frame counter wraps circularly (`Frame X of N`).
- **Android airgap restore double scanner** — continuous scan is native ZXing only (the RN HUD no longer sits under the capture activity). Back dismisses the camera and returns to restore.
- **Android ZXing recovered-frame overlay** — elapsed, unique UR `seq/seqLen` counts, and light haptic on new frames run **inside** the capture activity (JS timers and `HapticFeedback` freeze while MainActivity is paused). Haptics follow the in-app toggle via `setScanHud`. `VIBRATE` permission added.
- **iOS scanner HUD parity** — Vision Camera overlay uses the same unique UR seq tracker: live `N / T (P%)` bar from the first multipart frame, elapsed chip, and `HapticFeedback.light()` on new frames (respects the in-app haptics toggle). Decoder progress still replaces the local count when the fountain reports recovered fragments.
- **ZXing elapsed stuck at 0s** — status line elapsed is computed from scan-start `Date.now()` on each frame/progress update, not a JS interval that does not tick while the capture activity is in front.
- **Airgap restore stuck at 99% / N/N** — overlay unique-seq counts ignored fountain mix frames (`seq > seqLen`), so Fast mode could show `N/N` while the decoder was still incomplete. Overlay now counts original fragments only and stays off 100% until the camera closes.
- **Airgap restore stuck behind ZXing after complete** — fountain can finish below N/N (e.g. `334/470`). Import was deferred with `setTimeout(0)`, which does not run while MainActivity is paused behind the capture activity (same as elapsed `0s`). Back flushed the timer and revealed User Preferences with the keyshare already imported. Complete now stops ZXing and imports on the scan event (PSBT already did this); native finish pauses the barcode view, shows **Importing keyshare…**, then `finish()`. Emit still happens outside the native lock.
- **Airgap restore HUD frozen ~60%** — overlay only counts original `seq` 1..seqLen. After the first pass the sender emitted mix-only frames (`seq > seqLen`), so unique originals stopped growing even while mix was still reconstructable. Export now rewinds the fountain encoder every `2×seqLen` frames so missed originals replay; overlay shows a live **Mix N — keep scanning** line; JS dbg logs progress/errors/complete; native emit records last frame only after a successful JS event.

### Technical Details
- **Version**: `package.json` **4.0.6**; Android **`versionCode` 68** / **`versionName` 4.0.6**; iOS build **68** / **`MARKETING_VERSION` 4.0.6**.
- **Glass modals**: `@sbaiahmed1/react-native-blur` **6.0.1**; `components/GlassModalOverlay.tsx`; `theme.colors.modalBackdropGlass`; Jest mocks `BlurView` in `jest.setup.js`; iOS pod `ReactNativeBlur`.
- **Mempool providers**: `services/mempoolProvidersStore.ts` (`CONFIG_KEYS.MEMPOOL_PROVIDERS_ENTRIES`, `exclusiveEnable`, `getHeaderProviderDisplay`, `subscribeMempoolProviders`); `components/MempoolProvidersEditor.tsx`; Settings Network Providers + `UserPreferenceScreen` exclusive-enable / Skip; `MempoolClient` ranked `_getUrlsToTry` (enabled-only rewrite); `mempoolHealth` per-host window + `rankedHosts`; `NetworkContext` / `WalletService` seed `setPublicBases` + `setFeeAPIs` from enabled URLs only.
- **Health / send**: `services/mempoolHealth.ts`, `MempoolClient.ts`, `sendBalanceRecheck.ts`, `broadcastErrorMessages.ts`, `feeUtils.ts`, `CacheIndicator.tsx`, `syncFillWindow.ts`, `SyncCoordinator.ts`, `walletRefreshSession.ts`, `rateLimitRetry.ts` (`mapPool`, `MULTI_PROVIDER_SYNC_CONCURRENCY`). Settings Check uses `probeMempoolApiBasesOnce` (one pass over listed roots); the 30s poller still probes only `apiBase`.
- **Online/offline sandbox**: `services/walletOnlineStore.ts`, `providerHealthPoller.ts`, `components/Header.tsx`, `components/WalletOfflineSandboxModal.tsx`, `screens/WalletHome.tsx`, `screens/UtxosScreen.tsx`, `screens/WalletSettings.tsx`; fetch + native HTTP gated at boot.
- **MPC keep-alive**: `services/mpcKeepAlive.ts`, `MpcKeepAliveService.kt` (`specialUse` FGS, Wifi/Multicast locks), `MpcKeepAliveModule` (Android/iOS idle timer + `beginBackgroundTask` + local notifications + iOS Live Activity); pairing screens start/stop through persist; `POST_NOTIFICATIONS` / `FOREGROUND_SERVICE_SPECIAL_USE` / `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`. Play Console **Special use** declaration (not in the APK): App content → Foreground service → Special use; subtype already in `PROPERTY_SPECIAL_USE_FGS_SUBTYPE`; duration minutes (preparams) or ~60–120s (keysign/keygen) then `stopForeground`; not `dataSync` / mic / location / camera FGS. Device QA bullets live in `android/scripts/check-play-manifest.sh`.
- **Nav menu style**: `CONFIG_KEYS.NAV_MENU_STYLE` / `services/navMenuStore.ts` (absent = floating); Settings App → Menu; `components/FloatingTabBar.tsx` overlays MainTabs (`tabBar` height 0 / absolute); lock FAB elevation + matching border in `App.tsx`.
- **MPC**: `BBMTLib/dkls/payload_inbox.go`, `lan.go`, `nostr.go`; `services/mpcConnectionQuality.ts`, `components/MpcConnectionQuality.tsx`, `NostrRelaysEditor.tsx`, `nostrRelaysStore.ts`.
- **Android Play / LAN / share**: `AndroidManifest.xml`, `lanDiscoveryPermissions.ts`, `IncomingShareResolver.kt`, `MainActivity.kt`, `incomingFileClassifier.ts`, `android/scripts/build-play-aab.sh`, `check-play-manifest.sh`, `copy-play-artifacts.sh`.
- **Camouflage**: `IconChangerModule.java`, `MainApplication.kt`, `services/camouflageIcon.ts`, `services/camouflagePresets.ts`, `services/camouflagePin.ts`, `CONFIG_KEYS.CAMOUFLAGE_PIN_FAIL_COUNT` / `CAMOUFLAGE_PIN_LOCKED_UNTIL` / `CAMOUFLAGE_PIN_HASH` / `CAMOUFLAGE_PIN_ENABLED`, `components/CamouflagePinPad.tsx`, `screens/WalletSettings.tsx`, `screens/LoadingScreen.tsx`, `assets/camouflage/*.png`; aliases `.DefaultIconActivity` / `.AlternativeIconActivity` / `.NotesIconActivity` / `.WeatherIconActivity` / `.FilesIconActivity`. Settings selection and lock-screen branding read the enabled launcher alias; wallet wipe resets the alias to Bold.
- **EncryptedStorage**: only `keyshare`. `services/encryptedPrefsMigration.ts` copies leftover prefs into `app_config` (`encrypted_prefs_migration_done`, preserved on wallet delete). `getKeyshareMetadata` / `saveKeyshareMetadata` are SQLite-primary (`keyshare_meta_json`).
- **History**: `MerchantLabelRepository.ts`, `TransactionList.tsx`, `txVisualizerPhase.ts`, `TransactionVisualizer.tsx` (`collapseProgress` SharedValue), `TransactionDetailsModal.tsx` (Reanimated scroll-linked collapse).
- **QR scanners**: `components/QRScannerHud.tsx` (`useUrScanFrameHud`) / `utils/scanElapsed.ts` / `utils/urBytesQr.ts` (`recordUrScanFrame`, `urScanHudFromUniqueSimple`); iOS Vision Camera HUD matches Android ZXing elapsed + unique original-fragment frames + haptic. Android continuous = native ZXing HUD. Patch `rn-barcode-zxing-scan` `setScanHud` / emit outside lock / `finishContinuousScan` (pause + Importing… + finish). Airgap complete stops ZXing and imports on the scan event — no `setTimeout` behind the capture activity.
- **Airgap QR**: `services/airgapPin.ts`, `services/secureRandom.ts`; `utils/urBytesQr.ts` (`bufferToUr` / `receiveUrBytesPartAsBase64`, `UR_AIRGAP_SPEEDS` Default/Medium/Fast, `urSeqLenFromPart`, `urFountainWrapAfter`); `components/AnimatedUrQr.tsx` (`restartNonce`, wrap after `2×seqLen`, `maxFragmentLen`, `frameIntervalMs`); `AirgapKeyshareExportModal.tsx` (PIN → QR steps, speed cycle); `QRScanner.stopAndroidContinuousScan`; `KeyshareImportPasswordModal.tsx` (`inputMode: pin`); Welcome restore in `ShowcaseScreen.tsx`; Settings Security + `WALLET_SENSITIVE_ACTION_AUTH.airgapKeyshareExport`. Native `BbmtSecureRandom` / `BBMTLibNativeModule.secureRandom`.
- **Branta**: `@branta-ops/branta` **3.2.1**; `CONFIG_KEYS.BRANTA_ENABLED` (default off); `isBrantaEnabled()` gates Send, Home, list/details, and verified-tx backfill.
- **Coin control**: `utxo_tags` + `UtxoTagRepository`; `services/utxoCoinControl.ts` (`sanitizeUtxoTagDraft` / `isValidUtxoTag`); `UtxoDetailsModal` (save → toast + close); Send exclusive-pool JSON (no native MPC signature change).

---

## [4.0.5] - 2026-08-19

> **Patch release:** Transaction history now shows Branta merchant identity and an animated tx visualizer (wallet-signed vs network-received). Animated UR QR send/PSBT scanning is reliable at large UTXO counts. Nostr co-sign ranks relays by live fidelity, and sharing a `.share` / `.psbt` file from Files, WhatsApp, Signal, Telegram, or any other app lands on the existing Bold task instead of a duplicate Recents card or bouncing back to the sender.

### Added
- **Transaction visualizer in history details** — compact animated track in `TransactionDetailsModal`: wallet-signed flows show two keys merging (`CompactCosignTrack`); externally received txs show a single network origin (`CompactExternalTrack`); sent, consolidation, and rebalancing all use wallet origin.
- **Branta merchant identity on transaction history** — list rows resolve stored merchant labels (theme-aware logos, verified check) for Branta-enhanced payments; `branta_verified_txs` backfill migrates older payments that predate per-txid tracking.
- **Nostr relay fidelity telemetry** — native `TssHook` `type: "relay"` events (publish OK/fail, RTT, bulk vs critical, block/fallback) surface in JS logs with failure-always / success-throttled logging; does not move MPC %.
- **Local scriptPubKey derivation** — `scriptPubKeyFromAddress` plus send-prepare hydration from the local UTXO DB so compact QR coins do not need a mempool round-trip for `scriptpubkey`.
- **Incoming share URI resolver (Android)** — `IncomingShareResolver` copies `content://` shares (any provider) into cache using `DISPLAY_NAME` when the path has no `.share` / `.psbt` extension.

### Changed
- **Animated UR send QR** — shared `UREncoder` fountain stream (not sequential-only frames), 250ms frame interval, unique-fragment progress (`N of M`) instead of fountain 99% estimates; Android send scan ignores non-UR junk while assembling and no longer alerts/closes on garbage frames.
- **PSBT UR scan progress** — same unique-fragment progress on iOS overlay and Android ZXing text; decoder is not reset by ignored frames.
- **Send preview change path** — `resolveChangeAddressDisplayPath` looks up the QR/route change address in HD paths instead of showing this device’s next unused change index.
- **Nostr bulk publish** — bulk set is ranked by connected + EWMA RTT + consecutive failures (not CSV order); 4s per-bulk deadline then one critical fan-out retry across non-blocked relays.
- **Nostr attempt handshake** — subscribe delay runs *before* the publish deadline (45s publish / 55s wait) so the old 2s sleep no longer ate the 20s context.
- **Mempool sync yields during Nostr MPC** — `SyncCoordinator.pause()` / `resume()` abort in-flight HTTP so background sync does not contend with relay publish.
- **Share extension (iOS)** — activation matches generic file UTIs (`public.file-url`, `public.data`, `public.item`) from any share sheet; Swift still allowlists `.share` / `.psbt` only.

### Fixed
- **Android Recents: two Bold tasks after Share/Open with** — `documentLaunchMode="never"`, file VIEW filters are no longer `BROWSABLE`, and a non-root share activity forwards the intent to the existing `singleTask` instance then finishes.
- **iOS share bounce-back to the sending app** — share extension opens `boldwallet://import-keyshare` via the responder chain and delays `completeRequest` so Files/WhatsApp/Signal/Telegram (or any share sheet) actually foreground Bold with the import password modal.
- **Nostr co-sign `context deadline exceeded` on attempt handshake** — timeout no longer included the peer subscribe sleep; background mempool traffic paused for the session.
- **BBMTLib CI hang on “Install jq”** — skip `apt-get update`; `jq` is already on `ubuntu-latest`, install only as fallback.
- **Compact QR UTXOs missing scriptpubkey** — derive from address or local DB before any explorer enrich.

### Technical Details
- **Version**: `package.json` **4.0.5**; Android **`versionCode` 66** / **`versionName` 4.0.5**; iOS build **66** / **`MARKETING_VERSION` 4.0.5**.
- **New files**: `components/TransactionVisualizer.tsx` (expanded compact tracks), `services/BrantaVerifiedBackfill.ts`, `utils/scriptPubKeyFromAddress.ts`, `utils/sendQrScan.ts`, `android/.../IncomingShareResolver.kt`.
- **Native Nostr**: `BBMTLib/tss/nostr_attempt.go`, `nostrtransport/relay_publish.go`, `client.go`, `progress_hook.go`, `transport_progress.go`.
- **Share handoff**: `android/.../MainActivity.kt`, `AndroidManifest.xml`, `ios/BoldWalletShareExtension/ShareViewController.swift`, `Info.plist`, `KeyshareShareStorage.swift`.
- **CI**: `.github/workflows/bbmtlib-test.yml` jq step.

---

## [4.0.4] - 2026-08-06

> **Patch release:** Device RNG awareness — the wallet now surfaces a real-time assessment of each device's random number generator quality, grounded in actual hardware detection rather than assumed defaults.

### Added
- **`EntropyInfoCard` bottom sheet** — swipe-up info card showing live device entropy metadata: platform, OS version, device model, crypto framework, RNG source, hardware security module status, entropy pool health, and a clear **Strong / Weak** verdict; accessible from wallet settings.
- **Hardware-grounded RNG assessment** — `rng_assessment` is derived from actual device probes on both platforms rather than a hardcoded constant:
  - **Android**: reads `/proc/sys/kernel/random/entropy_avail`; factors in StrongBox Keymaster availability (API 28+); `entropy_avail` unreadable (fully-seeded CRNG on modern kernels) → **Strong**; ≥ 256 bits → **Strong**; 128–255 bits + StrongBox hardware → **Strong**; 128–255 bits without StrongBox → **Weak**; < 128 bits → **Weak**.
  - **iOS**: uses Secure Enclave availability probe (`SecItemCopyMatching` with `kSecAttrTokenIDSecureEnclave`); real device with SE → **Strong**; simulator or SE unavailable → **Weak**.
- **Binary Strong / Weak scale** — no ambiguous "Adequate" or "Unknown" labels; a Bitcoin vault demands a clear verdict. `DeviceEntropyMetadata.rng_assessment` type narrowed to `'Strong' | 'Weak'`.
- **Assessment-aware UI colors** — badge, icon tint, and assessment text use `colors.received` (green) for Strong and `colors.danger` (red) for Weak; the card is unmistakable regardless of theme.

### Technical Details
- **Version**: `package.json` **4.0.4**; Android **`versionCode` 64** / **`versionName` 4.0.4**; iOS build **64** / **`MARKETING_VERSION` 4.0.4**.
- **Modified files**: `native_modules/index.ts`, `components/EntropyInfoCard.tsx`, `android/.../BBMTLibNativeModule.kt`, `ios/BBMTLibNativeModule.swift`.

---

## [4.0.3] - 2026-08-05

> **Patch release:** Co-signing transport UX hardening — QR shorthand is now always reachable when sending Bitcoin or signing a PSBT, Nostr is gated by real keyshare capability, and pairing screen contrast and CTA colors are corrected for dark mode.

### Changed
- **Transport selector always opens on send and PSBT** — removed the direct bypass that previously skipped straight to local pairing when the keyshare has no `nostr_npub`; `TransportModeSelector` now opens for every co-sign flow so QR shorthand is always available for handoff.
- **Nostr capability gating** — `TransportModeSelector` accepts `nostrEnabled` and `defaultTransport` props; when Nostr is unsupported the card is visually disabled (`opacity 0.45`), taps are blocked, Local is pre-selected, and a short explanatory label is shown; Continue is immediately active.
- **Nostr support resolved from keyshare** — both `WalletHome` (`handleSend`, `processScannedQRData`) and `PSBTScreen` (`handlePSBTSign`) now call a shared `resolveNostrTransportSupport()` helper that reads `nostr_npub` from keyshare metadata before opening the modal; errors default to Nostr disabled.
- **Pairing sticky CTA — Bitcoin orange** — `PairingSpendStickyFooter` accepts an optional `buttonColor` prop; Start/Join co-signing buttons in both `MobilesPairing` and `MobileNostrPairing` now pass `theme.colors.bitcoinOrange` for consistent action emphasis across light and dark mode.
- **Local pairing dark-mode readiness text** — "Both devices must be ready." moved to a dedicated `readinessText` style that uses `colors.white` in dark mode instead of the previous near-invisible default text color.

### Technical Details
- **Version**: `package.json` **4.0.3**; Android **`versionCode` 63** / **`versionName` 4.0.3**; iOS build **63** / **`MARKETING_VERSION` 4.0.3**.
- **Modified files**: `components/TransportModeSelector.tsx`, `components/PairingSpendStickyFooter.tsx`, `screens/WalletHome.tsx`, `screens/PSBTScreen.tsx`, `screens/MobilesPairing.tsx`, `screens/MobileNostrPairing.tsx`.

---

## [4.0.2] - 2026-07-10

> **Feature release:** Branta.pro address verification SDK integration for merchant identification and verification display on Bitcoin sends. Verified merchant logos and links auto-detect from Branta-enhanced BIP-21 URIs in both WalletHome and SendBitcoinModal scanners, with seamless address/amount extraction and silent fallback on network errors.

### Added
- **Branta SDK integration** — `@branta-ops/branta@^3.1.3` (v2 API) with strict privacy mode for ZK-encoded merchant verification (plaintext addresses do not resolve). React Native crypto provider via `@noble/hashes` and `@noble/ciphers`.
- **BrantaService functional API** — `initializeBranta(network)` and `resolveBrantaQr(rawQr, network)` wrapper that normalizes network mapping ('mainnet' → Production, all others → Staging), handles SDK initialization, and swallows errors with silent fallback.
- **Merchant label persistence** — `MerchantLabelRepository` via SQLite `merchant_labels` table stores address → merchant metadata (platform, description, logoUrl, logoLightUrl, verifyUrl, fetchedAt) with upsert semantics.
- **BrantaVerificationCard component** — renders merchant verification badge showing platform (bold), optional description, and "Verified by Branta" clickable link; theme-aware logo selection (light/dark mode); returns null when no platform is present.
- **Branta-enhanced BIP-21 URI support** — `bitcoin:address?branta_id=...&branta_secret=...` URIs are parsed as standard BIP-21 (address + amount extracted immediately) PLUS trigger merchant lookup in parallel. Detected in both WalletHome scanner and SendBitcoinModal scanner.
- **Instant address/amount prefill from Branta QRs** — SendBitcoinModal immediately extracts address and amount from the bitcoin: URI via `parseBitcoinUri()` without waiting for API resolution; merchant info loads in background, enabling fee estimation to start instantly.
- **WalletHome Branta QR auto-detection** — `processScannedQRData` detects branta_id + branta_secret params and passes the raw QR to SendBitcoinModal via `initialBrantaRawQr` prop for seamless merchant lookup flow.
- **Comprehensive error handling** — nested try-catch blocks throughout Branta resolution (SDK call, result processing, database persistence) with silent fallback on all errors; database persistence errors do not block UI; network failures allow manual entry to continue.
- **Integration tests** — `__tests__/brantaService.test.ts` with 9 tests covering function exports, network mapping, crypto provider compatibility, privacy mode, URL sanitization, empty input handling, and address extraction.

### Changed
- **SendBitcoinModal initialization** — added `initialBrantaRawQr` prop support; Branta initialization and prop-provided QR pre-loading use try-catch; address and amount are extracted immediately from BIP-21 URI.
- **SendBitcoinModal Branta resolution** — async/await pattern with outer try-catch (SDK errors), middle try-catch (result processing), and inner try-catch (DB persistence); all error paths reset state to null and continue silently.
- **WalletHome scanner flow** — Branta ZK QR detection moved after standard BIP-21 parsing so address + amount are extracted from the URI first; Branta merchant lookup triggered as secondary background operation via `initialBrantaRawQr` prop.
- **SendBitcoinModal state management** — added `brantaRawQr` (directly scanned), `brantaRawQrProp` (from WalletHome), `brantaPayment`, `brantaVerifyUrl`, `brantaLoading`, `_brantaError` for comprehensive Branta flow tracking.
- **Imports** — added `parseBitcoinUri` export to `incomingUrlRouter.ts` for BIP-21 parsing in SendBitcoinModal.

### Fixed / hardening
- **Share-sheet file-type hardening (Android + iOS)** — narrowed file-share/open registration and native intake guards to supported extensions (`.share`, `.psbt`) so unrelated files (for example `.mp4`) are no longer suggested to/opened by BoldWallet; classifier fallback now returns `unknown` instead of treating unknown files as keyshare.
- **UI crash prevention** — all Branta errors (network timeouts, SDK failures, malformed responses, database errors) are caught and silently ignored; user can always manually enter address or use cached merchant info from prior scans.
- **Non-blocking persistence** — database write errors (full disk, permission issues) do not block merchant info display or prevent address from populating.
- **Privacy** — Branta SDK configured with `privacy: 'strict'` so plaintext addresses are never resolved; only ZK-encoded QRs with branta_id + branta_secret params trigger merchant lookup.
- **Type safety** — crypto provider adapters for `@noble/hashes` overloaded exports; hmac and sha256 wrappers match SDK function signatures.
- **Android QR scanner back-press re-open loop** — `QRScanner.tsx` (AndroidQRScanner) now keeps `isScanningRef.current = true` until `visible=false` propagates (removed premature reset in callback); `QRScanner.foss.tsx` adds `isScanningRef` useRef, properly guards single-mode re-entry, and handles back-press (`error=undefined, data=undefined`) by calling `onClose()` to prevent scanner auto-reopen on back button press. Fixes modal getting stuck in continuous scan loop.
- **Send/PSBT transport modal consistency** — Bitcoin send and PSBT signing now always open the transport selector (instead of bypassing directly to local pairing when Nostr is unsupported), so QR shorthand flow is always available for co-signing handoff.
- **Nostr capability gating** — transport selector now disables Nostr when keyshare metadata has no `nostr_npub`, preselects Local transport, and prevents unsupported Nostr routing while keeping Local continue path one-tap.
- **Pairing UI dark-mode and CTA contrast** — Local pairing readiness hint (“Both devices must be ready.”) now uses high-contrast text in dark mode; sticky Start/Join co-signing CTAs in both LAN and Nostr pairing screens now use Bitcoin orange for consistent action emphasis.
- **iOS keyshare share-sheet resume reliability** — `KeyshareShareModule` now buffers pending share notifications and re-emits only when RN listeners are attached (`startObserving`), preventing dropped `keyshareSharedFile` events when the app opens from share while backgrounded/locked.
- **Deferred shared-file processing until foreground** — `IncomingShareHandler` now gates shared-file handling on authenticated + app-active state, queues incoming URIs across background transitions, and drains processing on `AppState` active so keyshare password modal appears on first resume instead of requiring manual re-entry.

### Technical Details
- **Version**: `package.json` **4.0.2**; Android **`versionCode` 62** / **`versionName` 4.0.2**; iOS build **62** / **`MARKETING_VERSION` 4.0.2**.
- **New dependencies**: `@branta-ops/branta@^3.1.3`, `@noble/hashes@^1.4.0`, `@noble/ciphers@^0.4.0` (React Native crypto provider, zero transitive deps).
- **New files**: `services/BrantaService.ts`, `components/BrantaVerificationCard.tsx`, `services/repositories/MerchantLabelRepository.ts`, `__tests__/brantaService.test.ts`.
- **New DB table**: `merchant_labels` (`address TEXT PRIMARY KEY`, `platform TEXT`, `description TEXT`, `logo_url TEXT`, `logo_light_url TEXT`, `verify_url TEXT`, `fetched_at INTEGER`).
- **Modified files**: `screens/SendBitcoinModal.tsx`, `screens/WalletHome.tsx`, `services/Database.ts`, `services/incomingUrlRouter.ts`.
- **Build notes**: Metro config supports `unstable_enablePackageExports` for Branta SDK ESM exports; ensure native rebuild after adding dependencies.

---

## [4.0.1] - 2026-05-31

> **Patch release:** external intake for wallet setup and payments — share-sheet import for keyshares and PSBTs, **BIP-21 `bitcoin:` payment links only** (no HTTPS `/pay` or `boldwallet://pay`), and guards that block overwriting an existing wallet. Fixes iOS build issues introduced with the Share Extension and deep-link native modules, and the Android QR scanner SIGABRT reported in [#71](https://github.com/BoldBitcoinWallet/BoldWallet/issues/71).

### Added
- **Never-overwrite wallet guard** — `assertNoExistingWallet()` / `WalletAlreadyLoadedError` in `services/walletGuard.ts`; enforced before keyshare persistence in `walletSetupOrchestrator` and manual restore on **Welcome**; Setup/Restore disabled when a keyshare is already loaded.
- **Unified incoming file router** — `IncomingShareHandler` + `incomingShareBridge` / `incomingFileClassifier` route shared `.share` keyshares and `.psbt` files (extension hint or magic-byte peek); PSBT opens **PSBT** tab with `sharedPsbtBase64`; keyshare opens password modal then verified persist.
- **Keyshare import from share / files** — `services/keyshareImport.ts` and `KeyshareImportPasswordModal` (read URI → decrypt → `persistWalletKeyshare`); shared alert helpers for wallet-already-loaded and invalid keyshare.
- **Deep link routing** — `incomingUrlRouter` + `IncomingUrlHandler` for `bitcoin:` pay URIs and `boldwallet://import-keyshare`; **Send** prefill via `sendAddress` / `sendAmountBtc` on **WalletHome** and `initialAmountBtc` on **SendBitcoinModal`.
- **Native URL / share bridges** — `IncomingUrlModule` and `KeyshareShareModule` (iOS Swift + Android Kotlin); cold-start pending URL/file via App Group / UserDefaults; **BoldWalletShareExtension** (iOS Share Sheet) for keyshare and PSBT files.
- **Platform declarations** — Android intent filters for `bitcoin:`, `boldwallet:`, `.share`, `.psbt`; iOS custom URL schemes and `.psbt` document type in **Info.plist** (no Associated Domains / App Links for payments).
- **Deep-link docs** — `docs/deep-links/README.md` documents `bitcoin:` and `boldwallet://import-keyshare` only.
- **Tests** — `__tests__/walletGuard.test.ts`, `incomingUrlRouter.test.ts`, `incomingFileClassifier.test.ts`, `keyshareImport.test.ts`, `keyshareShareBridge.test.ts`; orchestrator guard coverage.

### Changed
- **Welcome / Showcase** — blocks new setup or restore when a wallet is present; share-import and deep-link keyshare paths reuse the same never-overwrite rules as in-app restore.
- **React Navigation linking** — `App.tsx` prefixes: `bitcoin:` and `boldwallet://` only.
- **Privacy-first payments** — removed HTTPS `/pay` App Links, `boldwallet://pay`, and the public `boldbitcoinwallet.com/pay` landing page (welcome repo); users share standard BIP-21 URIs.
- **QR scanner lifecycle (Android)** — `QRScanner` / `QRScanner.foss` call `stopQrReader()` when the modal closes or the app reloads; clears stale ZXing callbacks before navigation (e.g. Welcome → setup flow).

### Fixed
- **[#71](https://github.com/BoldBitcoinWallet/BoldWallet/issues/71) — Android SIGABRT in `BarcodeZxingScanModule.onActivityResult`** — patch `rn-barcode-zxing-scan`: clear callback before invoke, ignore unrelated request codes, bail when React instance is inactive, swallow stale-callback `RuntimeException`; add `stopQrReader()`; trim patch-package artifact noise from `android/build/` transforms.
- **Never-overwrite wallet** — wallet cannot be silently replaced by a second keyshare import (setup, restore, or share sheet).
- **iOS build (Xcode 26.4)** — Share Extension bridging header scoped per target (no project-wide `SWIFT_OBJC_BRIDGING_HEADER` bleed); `#import <React/RCTEventEmitter.h>` before `BoldWallet-Swift.h` in **AppDelegate.mm**; `import UIKit` in `KeyshareShareAppDelegate.swift` for launch-option URL handling.

### Technical Details
- **Version**: `package.json` **4.0.1**; Android **`versionCode` 61** / **`versionName` 4.0.1**; iOS build **61** / **`MARKETING_VERSION` 4.0.1**.
- **New modules**: `services/walletGuard.ts`, `services/incomingUrlRouter.ts`, `services/incomingUrlBridge.ts`, `services/incomingShareBridge.ts`, `services/incomingFileClassifier.ts`, `services/keyshareImport.ts`, `services/psbtImport.ts`, `components/IncomingShareHandler.tsx`, `components/IncomingUrlHandler.tsx`, `components/KeyshareImportPasswordModal.tsx`, `ios/BoldWalletShareExtension/*`, `ios/IncomingUrlModule.*`, `ios/KeyshareShareModule.*`, `ios/KeyshareShareAppDelegate.swift`, `android/.../IncomingUrlModule.kt`, `android/.../KeyshareShareModule.kt`.

---

## [4.0.0] - 2026-05-31

> **Major release:** new wallets ship on **DKLs23 (libtss)** MPC while **GG18 (BNB)** wallets keep working unchanged. Native MPC is unified under **`libbbmtmobile`** on iOS and Android. This release also ships the **3.1.1** reliability and settings work that landed on the release branch after `main` at **3.1.0**, plus hardened DKLS spend/sign party mapping, verified keyshare persistence after keygen/import, strict launch without the secure blob, and post-setup context refresh.

### Added
- **LAN keygen session parser** — `parseLanKeygenSessionPayload()` in `services/lanSession.ts` extracts the 64-char chain-code seed from `{attemptId64}:{seed64}` handshake payloads.
- **LAN prep card copy** — `WALLET_SETUP_PREP_CARD` / `getWalletSetupPrepCardCopy()` in `services/walletSetupUi.ts` (task-first prep text shared for future LAN/Nostr parity).
- **Shared MPC panic recover helpers** — `BBMTLib/tss/panic.go` (`LogPanic`, `RecoverAsError`, `RecoverGoroutine`, `normalizeChainCodeHex`); mirror in `BBMTLib/dkls/log.go` and `tss/nostrtransport/panic.go`; DKLS `panic_test.go`, `tss/common_test.go`.
- **MPC `attempt_id` per co-sign round** — master/initiator generates a fresh 64-hex id each retry so identical Send BTC / PSBT intent gets isolated pre-agreement rooms on LAN and Nostr (`services/mpcAttemptId.ts`, `services/lanSession.ts`, `BBMTLib/tss/nostr_attempt.go`); Nostr initiator = lexicographically first signing npub; join side rejects already-seen LAN attempt ids.
- **Transport upload subprogress** — thin bar under MPC modal status during outbound LAN HTTP posts and Nostr chunk publishes (`ReportTransportProgress`, `components/MpcTransportSubprogress.tsx`, `services/mpcTransportProgress.ts`); Nostr shows determinate `chunk/total`, LAN indeterminate; does not affect main MPC % ring.
- **MPC flow alert guards** — `services/mpcFlowAlerts.ts` suppresses stale error popups after abort, unfocus, or inactive flow (`shouldShowMpcFlowAlert`, `isMpcAbortedOrCanceledError`).
- **Nostr subscribe-only attempt handshake** — `RunSubscribeOnly` on message pump for attempt-id exchange without relay history query (`BBMTLib/tss/nostrtransport/pump.go`).
- **Tests** — `__tests__/mpcAttemptId.test.ts`, `__tests__/mpcFlowAlerts.test.ts`, `__tests__/mpcTransportProgress.test.ts`, `__tests__/lanSession.test.ts` (keygen payload + error detection), `__tests__/walletSetupUi.test.ts`; Go `BBMTLib/tss/peers_publish_test.go`, `tss/common_test.go` (`normalizeChainCodeHex`), `dkls/panic_test.go`; DKLS cancel-all, transport hooks, and attach lifecycle.
- **DKLS MPC matrix tests** — `TestMpcMatrix` in `BBMTLib/dkls/mpc_matrix_test.go` covers LAN/Nostr **keygen** (duo + trio) and **keysign** (2-of-2 duo, 2-of-3 subset); `./scripts-dkls/dkls-mpc-matrix-test.sh` and inclusion in `dkls-test-all.sh` (skip with `DKLS_SKIP_MPC_MATRIX=1`).
- **RN DKLS signing party resolution** — `resolveDklsLanSigningPartiesFromKeyshare` and `resolveDklsNostrSigningParties` in `lanMpcSetup.ts`, wired into LAN/Nostr pairing spend flows (committee order and npub-aware labels, peers-only for transport).
- **Verified keyshare persistence** — `persistWalletKeyshare` writes the blob, read-back verifies, then saves metadata (`throwOnError`); `KEYGEN_FINALIZING_STORAGE_STATUS` while storage completes; `verifyWalletKeysharePersisted()` helper.
- **`hasUsableWalletKeyshare()`** — launch/routing guard that requires the secure `keyshare` blob (not metadata alone).
- **Post-setup context refresh** — `wallet:keyshare-ready` (from `saveKeyshareMetadata`) now refreshes **WalletContext**, **WalletService** (`refreshAfterKeyshareReady`), and **WalletHome** (reinit when already mounted); **UserContext** already listened.
- **Nostr relay publish modes** — `nostrtransport/relay_publish.go` with **critical** vs **bulk** fan-out for gift-wrap publishes (ready/complete vs MPC chunks).
- **Tests** — `__tests__/walletRouteGuard.test.ts`, `__tests__/walletKeyshareRefresh.test.ts`; expanded `lanMpcSetup`, `mpcProgress`, `mpcProgressUi`, `walletSetupOrchestrator`, and `walletKeysharePresence` coverage.
- **DKLs23 threshold wallets (duo 2-of-2, trio 2-of-3)** — new default MPC stack for wallet creation on **LAN** and **Nostr**, with the same Bold setup flows (Choose Your Setup → pair → keygen). Existing GG18 keyshares are detected automatically and continue to send, sign PSBTs, and co-sign on LAN/Nostr without migration.
- **Spend, send BTC, and PSBT signing for DKLs23** — Bitcoin transactions and PSBT flows route through the wallet’s detected backend (`tss_backend: dkls23` vs `gg18`). Trio spends use **two signers** (local device + one co-signer), matching GG18 2-of-3 behavior; Nostr trio shows a **co-signer picker**, LAN picks the discovered peer with **committee-correct** party ids for DKLS (not Wi‑Fi IP slot labels).
- **Unified native MPC runtime** — single **`libbbmtmobile`** artifact (GG18 + DKLs) replaces a second gomobile `Tss.xcframework` / `tss.aar` on device, avoiding duplicate Go runtimes and related crashes. Android loads `libbbmtmobile.so` + `libdkls_jni.so`; iOS links `BbmtMobile/libbbmtmobile.xcframework` with `BbmtBridge` / `TssShim`.
- **Shared wallet-setup orchestration** — `walletSetupOrchestrator` + `lanMpcSetup` / `lanMpcTransport` centralize LAN/Nostr keygen prep, trio role assignment, relay reachability, and keyshare persistence (including **Nostr `nsec` embedded in the DKLS keyshare** for signing without passing secrets through JS).
- **MPC progress UX (DKLS + GG18)** — `mpcProgress` / `mpcProgressUi` map native keygen/keysign steps to percent and phase labels; send flows show UTXO-prep progress; pairing screens surface backend-aware prepare copy (seconds for DKLS `helloDkg` vs minutes for GG18 preparams).
- **Wallet Information (Devices)** — fingerprint color band, duo/trio phone icons, key-index badge, TSS backend logos, and **DKLs23 (libtss)** vs **GG18 (BNB)** from keyshare metadata; **Created At** tap shows full localized setup time.
- **Wallet biometric gate** — `walletBiometricAuth` prompts before dev keyshare inspector, Settings backup/delete, and enabling developer mode (shared with lock-screen biometrics).
- **Native keyshare presence** — `hasKeyshareInSecureStorage` on iOS/Android; `resolveInitialWalletRoute()` opens **MainTabs** only when the secure keyshare blob exists.
- **Developer keyshare inspector** — dev builds can view a redacted JSON tree of the stored keyshare (`KeyshareJsonTree`, `keyshareDevView`) for support and QA.
- **Send-BTC preparation layer** — `sendBtcPrepare` consolidates UTXO/path/change assembly used by Nostr and LAN send flows.
- **Shared transaction flow UI** — `TransactionFlowDiagram`, `SigningTxRecap`, `transactionFlowUtils`, and `types/transactionFlow` unify send-BTC and PSBT confirmation on LAN/Nostr pairing screens and `PSBTModal` (collapsible input/output diagram, recap lines, network badge).
- **`useSendTxPreview` hook** — loads UTXO + change preview once for send confirmation (QR `utxosJson` or wallet fetch with surfaced errors).
- **`PairingSpendStickyFooter`** — pinned co-sign / broadcast actions on pairing spend and sign flows with safe-area scroll padding.
- **Richer PSBT parsing (native)** — `ParsePSBTDetails` returns per-input addresses, output `derivationPath` / `isChange` from BIP32 derivation, and `outputDerivePaths`.
- **LAN discovery helpers** — `isIPv4LanHost`, `isLanPeerDiscoveryPayload`, `raceLanPeerDiscovery`, and `coalesceLanHost` filter native `error:…` strings and non-IP hosts from peer discovery.
- **`resolveGg18LanSigningPartiesFromKeyshare`** — GG18 LAN spend/sign resolves `local_party_key` and committee peers from the keyshare (npub-aware), matching the DKLS committee-correct signing path.
- **Lock screen preferences (from 3.1.1)** — toggles for the **quotes manchette** and **GitHub update checker** on the unlock screen.
- **Documentation & scripts** — `BBMTLib/docs/DKLS_MOBILE.md`, `DKLS_SECURITY.md`, `docs/GG18_DKLS_COEXISTENCE.md`, `BBMTLib/docs/SELF_CUSTODY_OPERATIONS.md` (self-custody recovery/ops runbook for 2-of-2 and 2-of-3), RECOVER.md DKLs23 section; `scripts-dkls/` for local/Nostr/LAN deterministic MPC tests, `scripts-dkls/security-release-gate.sh` (sensitive-log scan + pinned libtss + MPC tests), and CI (`dkls-scripts-test.yml`, `.github/scripts/check-sensitive-logs.sh`).

### Changed
- **LAN wallet-setup prep UI** — replaced “Superior Security / ENTERPRISE-GRADE” marketing block with a short task-first card (“Prepare this device” + optional “About multi-device security” link) on `MobilesPairing.tsx`.
- **GG18/tss panic handling** — inline defer/recover blocks refactored to shared helpers (same `internal error (panic): %v` format preserved).
- **LAN co-sign payload format** — `{attemptId64}:{seed64}:{amount}:{fees}:{party}` (send) and `{attemptId64}:{seed64}:{psbtHash}:{party}` (PSBT); join validators require matching attempt id and tx intent.
- **Nostr session scoping** — `sessionFlag = H(txIntent, attempt_id)`, `sessionID = H(txIntent, attempt_id, fullNonce)` for send and PSBT pre-agreement/keysign.
- **Nostr keysign lifecycle** — per-input keysign uses `AttachNostrOperationRoot()` instead of nested `begin/end` so mobile abort keeps one active cancel handle for multi-input flows.
- **MPC progress hooks** — `type: transport` events parsed separately from keygen/keysign percent mapping (`services/mpcProgressUi.ts`).
- **Keygen success UX** — LAN/Nostr pairing only reports MPC complete (`mpcDone`) after `persistWalletKeyshare` succeeds; UI can show finalizing-storage status until verified.
- **Keyshare import** — Welcome/Showcase restore uses `persistWalletKeyshare` (same verify path as setup) instead of raw `EncryptedStorage.setItem` + metadata only.
- **Cold start routing** — `resolveInitialWalletRoute()` no longer opens **MainTabs** on orphan `keyshare_meta`; missing blob clears stale metadata and routes to **Welcome**.
- **Wallet init guards** — `WalletService`, `WalletContext`, and `WalletHome` skip initialization without the secure blob and redirect or clear orphan metadata as needed.
- **MPC progress** — additional DKLS/GG18 step mapping and UI labels for keygen/keysign (including UTXO-prep phases on send).
- **Nostr transport** — messenger/client/pump refactors for relay selection, publish mode, and session pumping (pairs with DKLS Nostr keysign hardening).
- **New wallets default to DKLs23** — opt out via developer **DKLS23_OPTED_OUT** (long-press **Choose Your Setup** on Welcome) to run legacy GG18 preparams and keygen.
- **LAN MPC setup** — trio keygen uses sorted **KeyShare1–3** roles, master relay host, and persisted pairing roles; trio LAN keygen preflight (`trioLanKeygenPreflight`) blocks start until relay and roles are consistent.
- **Keyshare labels everywhere** — `KeyShare1`–`KeyShare3` derived from lexicographically sorted `keygen_committee_keys` (metadata or full JSON), including committee npub→label helpers for DKLS Nostr/LAN spend.
- **Nostr trio send/sign** — participating npubs CSV is **local + selected peer** only; session id still uses the full committee for coordination.
- **Sync and mempool traffic (from 3.1.1)** — `SyncCoordinator` runs price/balances/UTXOs/transactions **sequentially** after HD discovery; address `/txs` fetches use **429 retry** and per-attempt timeouts.
- **Full wallet delete** — clears app config (except migration flag), network provider and Nostr relay tables, and related native state so a deleted wallet does not leave stale prefs or metadata.
- **Wallet Information styling** — theme-aligned value pills (neutral surfaces vs brand fills), shared border color/radius, and light/dark link colors (e.g. Chrome extension); removed bulky “Settings > Security” footer from the info card.
- **BBMTLib NOTICE** — pragmatic third-party attribution for **libtss**, **frost**, **DKLs23**, **go-nostr**, and **tss-lib**, with **BoldBitcoinWallet** org forks as sustained distribution mirrors.
- **LAN/Nostr pairing spend & sign** — large refactor onto shared transaction UI (`TransactionFlowDiagram`, sticky footer, `useSendTxPreview`); removed duplicated inline preview/flow blocks (~2k lines net).
- **`PSBTModal`** — uses shared `TransactionFlowDiagram` and `mapParsedPsbtDetails` instead of a one-off flow layout.
- **MPC progress during send/keysign** — UTXO-build phase maps to early percent before per-UTXO signing; progress hooks accept per-input session ids (`${session}${index}` suffix) for multi-path LAN/Nostr signing.
- **GG18 Go dependency pin** — upgraded BNB TSS library from `github.com/bnb-chain/tss-lib/v2 v2.0.2` to `github.com/bnb-chain/tss-lib/v3 v3.0.0` (module path migration to `/v3` across `BBMTLib/tss/*`); **`go.mod` replace** resolves **`v3.0.0`** from **`github.com/BoldBitcoinWallet/tss-lib`** (org mirror of bnb-chain).

### Fixed / hardening
- **GG18 LAN keygen chaincode** — `runLanWalletKeygen` passes only the 64-char **seed** from the LAN handshake to native keygen (full `{attemptId}:{seed}` still binds `sessionID`); Go `normalizeChainCodeHex` fallback in `JoinKeygen` / Nostr keygen fixes `encoding/hex: invalid byte: ':'` when legacy callers pass the full payload. Also corrects DKLS `chain_code_hex` in exported keyshares.
- **LAN duo join-first wallet setup** — publish handshake validates non-empty encrypted `data` + expected peer pubkey (probes no longer complete publish); joiner retries `fetchData` on native `error:` payloads and validates keygen session shape; extended LAN keygen join wait; `releaseLanHandshakePort` on setup entry and relay stop.
- **DKLS panic recover parity with GG18** — `recoverAsError` on all DKLS mobile entry points (`JoinKeygen`, `JoinKeysign`, `HelloDkg`, etc.) plus LAN/Nostr pump goroutines; panics surface as `internal error (panic): …` instead of killing the process.
- **DKLS Go tests under `-short`** — LAN/Nostr integration matrix skipped in short mode (`skipIntegrationIfShort`); `go test ./dkls/... -short` ~13s vs full integration suite.
- **Same-tx co-sign retry (LAN + Nostr)** — immediate retry with both peers starting together no longer mis-sessions from stale pre-agreement nonces or consumed LAN payloads; documented in `BBMTLib/docs/DKLS_MOBILE.md`.
- **Late timeout/error popups after Abort** — pairing screens guard wallet setup, send, and PSBT alerts/navigation on abort + screen focus; PSBT LAN path no longer navigates to Wallet on error/abort.
- **Nostr cancel propagation** — PSBT pre-agreement uses active Nostr root context (not detached `Background`); canceled operations report `nostr mpc aborted during …` instead of timeout wording (`NostrMpcContextErr`).
- **DKLS abort wiring** — `CancelMpcSession("")` cancels all registered sessions; Nostr DKG/keysign and MPC round loops honor `ctx.Done()` instead of waiting for wall-clock deadlines only.
- **Nostr post-abort cooldown** — remains **15s after abort only** (not after successful co-sign), so immediate same-tx retry stays viable when both peers restart together.
- **DKLS LAN keysign party IDs** — `partyIDFromParticipatingKey` maps Wi‑Fi/LAN monikers and **KeyShareN** labels via sorted `keygen_committee_keys` (npub committees included); duplicate peer labels rejected; LAN relay join key aligned with `share.Identifier()`; signing resolve passes **peers-only** `LANPeerIDs` / `NostrPeers`.
- **DKLS Nostr keysign** — participating npub list normalized and deduped; transport/runner use co-signer peers only (not full committee in the signing set).
- **Signing resolve** — committee-aware LAN resolve in `signing_resolve.go`; integration tests updated for duo/trio LAN and Nostr keysign paths.
- **DKLS trio LAN co-signing** — spend/sign resolves signing parties from **keygen committee order**, fixing `local party id N not in signing set` when the device’s DKLS party id did not match LAN IP-based `KeyShare1,KeyShare2` assumptions.
- **GG18 LAN co-signing** — spend/sign uses `resolveGg18LanSigningPartiesFromKeyshare` so `local_party_key` and committee peers win over Wi‑Fi pairing slot labels (same failure mode as DKLS).
- **LAN peer discovery** — ignores native timeout `error:…` payloads and hostnames/non-IPv4 tokens so discovery does not treat failures as peers.
- **PSBT change labeling** — change outputs prefer BIP32 chain index from PSBT output derivation when present, with amount heuristic as fallback only.
- **DKLS Nostr keyshare** — party `nsec` persisted in keyshare JSON (GG18-compatible encoding) so Nostr send/PSBT signing can load credentials from secure storage.
- **MPC security hardening (DKLS23 + GG18)** — sensitive logging redaction in Go (`sanitizeLogMessage`), iOS/Android (no `raw_json` keyshare logs), and native modules; pre-agreement Nostr paths use **subscribe-only** relay reads with strict JSON payload validation (`attempt_id`, nonce format, timestamp freshness); GG18 `UpdateFromBytes` runs on a single goroutine (no concurrent party mutation); inbound parse errors no longer echo raw wire payloads.
- **LAN transport integrity** — relay envelopes use SHA-256 digest (`d1:`) and, when a session key is present, HMAC-SHA256 auth tags (`h1:`); receive path rejects mismatched envelopes.
- **MPC supply-chain resilience (libtss + tss-lib)** — DKLs23 builds clone **`BoldBitcoinWallet/libtss`** (tag **`boldwallet-v4.0.0-libtss-ae1f891`**, commit **`7a712f345b710f98e7f7a26582427ad814852a63`**) with **`vendor/frost`** and **`vendor/DKLs23`** submodules; Rust deps resolve from **`BoldBitcoinWallet/frost`** and **`BoldBitcoinWallet/NDKLs23`** at pinned revs; **`DerivePathWithChainCode`** is baked into the fork (runtime **`derive-path-with-chain-code.patch`** removed); **`setup-libtss.sh`** / CI use **`git clone --recurse-submodules`**.
- **libtss supply-chain pin** — CI and local builds verify **`BoldBitcoinWallet/libtss`** at commit **`7a712f345b710f98e7f7a26582427ad814852a63`** (`.github/actions/setup-libtss/action.yml`, `BBMTLib/mobile-deps/libtss/build-libtss.sh`).
- **DKLS nonce-reuse handling** — signing paths map libtss nonce-reuse failures to `ErrNonceReuseDetected` and fail closed (`BBMTLib/dkls/security.go`).
- **DKLS availability hardening** — bounded missing-fragment retries (`maxMissingFragmentRetries = 6`) to reduce griefing from withheld MPC fragments.
- **Memory hygiene** — sensitive decode buffers cleared after use in keyshare import and GG18 message parsing (`clear()` helpers).
- **libtss init** — `initLibtss()` attempts `OptMlock` with safe fallback when `CAP_IPC_LOCK` is unavailable.
- **iOS build (Xcode 26.4 / Apple Clang 21)** — CocoaPods **fmt** patch for `FMT_USE_CONSTEVAL`; **`Tss.xcframework` link-only** (no embed) on branches that still reference it; **4.0.0** uses **`libbbmtmobile`** instead.
- **Android** — single Go runtime packaging; `ensureDklsLanRuntime` before DKLS LAN keygen where required.
- **Fee estimation errors** — clearer user-facing messages via `feeErrorMessages`.
- **UTXO dedup** — repository layer avoids duplicate UTXO rows during sync.
- **Lock screen reload** — `app:reload` after lock re-authenticates without re-running welcome routing; route revalidation only after wallet delete (`revalidateRoute`).
- **Lock → Welcome regression** — unlock no longer sends users to Showcase/Welcome when a wallet keyshare is still on device.

### Technical Details
- **Version**: `package.json` **4.0.0**; Android **`versionCode` 60** / **`versionName` 4.0.0**; iOS build **60** / **`MARKETING_VERSION` 4.0.0**.
- **GG18 dependency baseline**: `github.com/bnb-chain/tss-lib/v3` pinned to **`v3.0.0`**, resolved via **`github.com/BoldBitcoinWallet/tss-lib/v3`** (`BBMTLib/go.mod` replace).
- **DKLs23 dependency baseline**: **`BoldBitcoinWallet/libtss`** @ **`7a712f3…`** with vendored **frost** / **NDKLs23** submodules; org mirrors: **`BoldBitcoinWallet/frost`**, **`BoldBitcoinWallet/NDKLs23`**, **`BoldBitcoinWallet/libtss`**, **`BoldBitcoinWallet/tss-lib`**.
- **Build**: `BBMTLib/build-all.sh` or `build-dkls.sh` before device QA; see `BBMTLib/docs/DKLS_MOBILE.md`. Rebuild native after Go changes (`libbbmtmobile.xcframework` / `tss.aar`).
- **New / notable modules**: `BBMTLib/dkls/mpc_matrix_test.go`, `BBMTLib/dkls/party_test.go`, `BBMTLib/dkls/security.go`, `BBMTLib/scripts-dkls/dkls-mpc-matrix-test.sh`, `BBMTLib/scripts-dkls/security-release-gate.sh`, `.github/scripts/check-sensitive-logs.sh`, `BBMTLib/tss/nostrtransport/relay_publish.go`, `BBMTLib/dkls/*`, `services/tssBackend.ts`, `services/walletSetupOrchestrator.ts`, `services/lanMpcSetup.ts`, `services/mpcProgress.ts`, `services/sendBtcPrepare.ts`, `services/walletBiometricAuth.ts`, `utils/fingerprintPillColors.ts`, `components/KeyshareJsonTree.tsx`, `components/TransactionFlowDiagram.tsx`, `components/SigningTxRecap.tsx`, `components/PairingSpendStickyFooter.tsx`, `components/transactionFlowUtils.ts`, `hooks/useSendTxPreview.ts`, `types/transactionFlow.ts`, `ios/TssShim.swift`, `ios/BbmtBridge.mm`; tests `__tests__/walletRouteGuard.test.ts`, `__tests__/walletKeyshareRefresh.test.ts`, `__tests__/walletKeysharePresence.test.ts`, `__tests__/fingerprintPillColors.test.ts`, `__tests__/transactionFlowUtils.test.ts`, `__tests__/lanMpcSetup.test.ts` (GG18 + DKLS LAN signing, discovery payload).
- **Modified files** (selection): `BBMTLib/dkls/party.go`, `signing_resolve.go`, `keysign.go`, `lan.go`, `nostr.go`, `App.tsx`, `screens/MobilesPairing.tsx`, `screens/MobileNostrPairing.tsx`, `screens/ShowcaseScreen.tsx`, `screens/WalletHome.tsx`, `screens/PSBTModal.tsx`, `screens/WalletSettings.tsx`, `context/WalletContext.tsx`, `services/WalletService.ts`, `services/TssProvider.ts`, `BBMTLib/tss/psbt.go`, `android/.../BBMTLibNativeModule.kt`, `ios/BBMTLibNativeModule.swift`, `BBMTLib/tss/keygen_dispatch.go`, `BBMTLib/tss/keysign_dispatch.go`, `BBMTLib/NOTICE`, `android/app/build.gradle`, `ios/BoldWallet.xcodeproj/project.pbxproj`, `utils.js`, `components/KeyshareInfoContent.tsx`.

---

## [3.1.1] - 2026-05-13

### Added
- **Lock screen preferences** — toggles for the **quotes manchette** (`CONFIG_KEYS.LOCK_SCREEN_MANCHETTE_ENABLED`) and the **GitHub update checker** (`CONFIG_KEYS.LOCK_SCREEN_UPDATE_CHECKER_ENABLED`), with **`assets/megaphone-icon.png`** for Settings; when the update checker is off, the version chip stays visible but the check is read-only.
- **`getKeyshareDisplayLabel()`** in `utils.js` — returns `KeyShareN` when committee mapping exists, otherwise the raw MPC party id for clearer UI when labels cannot be derived.
- **`AppConfigRepository.clearForWalletDelete()`** — deletes all `app_config` keys except `SQLITE_MIGRATION_DONE` on full wallet delete so stale mempool URLs, theme, tabs, fee/currency prefs, Nostr relay CSV, HD scan options, loading-quotes cache, and keyshare metadata mirror are cleared.
- **`Database.clearConfigInfrastructureTables()`** — removes `network_providers` and `nostr_relays` rows during full wallet delete (with the new app_config clear path).

### Changed
- **MPC keyshare labels (KeyShare1–3)** — single rule everywhere: lexicographically sorted `keygen_committee_keys`, trimmed strings, works from metadata or full keyshare JSON; applied across **Device**, **Wallet home**, **Wallet settings**, and **Mobiles pairing** (including label after keygen).
- **`SyncCoordinator`** — after HD discovery, runs **price, balances, UTXOs, then transactions sequentially** instead of parallel timers hitting the same `apiBase` at once (reduces rate limiting).
- **`WalletService.fetchTransactionsForAddresses`** — mempool address `/txs` GETs use **`with429Retry`** with an **8s per-attempt timeout** (via `mempoolClient.get(..., { timeoutMs: 8000 })`).
- **Wallet settings (About / Legal)** — Legal rows aligned with About; lock-screen manchette and update-checker controls live with related prefs.
- **`LoadingScreen`** — respects the new lock-screen toggles for manchette vs update UI behavior.

### Fixed / hardening
- **Full wallet delete / import reset** — calls **`clearForWalletDelete`**, **`clearConfigInfrastructureTables`**, and expanded native/Showcase cleanup so a deleted wallet does not leave behind the old config surface.
- **Android** — `android:allowBackup="false"` so OS cloud backup does not restore app-private data.
- **iOS build (Xcode 26.4 / Apple Clang 21)** — `Podfile` **`post_install`** patches CocoaPods **`fmt`** 11.0.2 `base.h` (`FMT_USE_CONSTEVAL` off for `__apple_build_version__ >= 21000000`); **`chmod`** before write because pod headers are read-only. See [fmtlib/fmt#4740](https://github.com/fmtlib/fmt/issues/4740).
- **iOS project** — **`Tss.xcframework`** is **linked only** (removed **Embed Frameworks** copy phase); the slice is a **static** archive, so embedding was unnecessary.

### Technical Details
- **Version**: `package.json` **3.1.1**; Android **`versionCode` 59** / **`versionName` 3.1.1**; iOS build **59** / **`MARKETING_VERSION` 3.1.1**.
- **New / notable files**: `assets/megaphone-icon.png`. **`WalletService`** now uses existing **`with429Retry`** from `services/sync/rateLimitRetry.ts` for address `/txs` fetches (same helper as sync workers).
- **Modified files** (selection): `ios/Podfile`, `ios/Podfile.lock`, `ios/BoldWallet.xcodeproj/project.pbxproj`, `package.json`, `package-lock.json`, `android/app/build.gradle`, `android/app/src/main/AndroidManifest.xml`, `utils.js`, `services/Database.ts`, `services/repositories/AppConfigRepository.ts`, `services/WalletService.ts`, `services/sync/SyncCoordinator.ts`, `screens/LoadingScreen.tsx`, `screens/WalletSettings.tsx`, `screens/DeviceScreen.tsx`, `screens/WalletHome.tsx`, `screens/MobilesPairing.tsx`, `screens/ShowcaseScreen.tsx`.

---

## [3.1.0] - 2026-04-03

> **Versioning note:** This ship list was drafted **2026-04-02** under a `3.0.8` working label, then released and merged to `main` as **`v3.1.0`** (merge `96cc7dd`, PR #68).

### Added
- **Loading screen manchette (rolling quotes)** — DB-first cache plus background sync of remote `QUOTES.md` (config key `loading_quotes_json`), refresh when the app returns to the foreground, and a bottom ticker on the unlock screen.
- **WebView CSS marquee** — horizontal scrolling quotes rendered in `react-native-webview` (HTML/CSS animation) to avoid heavy RN layout on the lock screen; **`**bold**`** segments render as bold in the ticker and in the reduced-motion static text path.
- **Themed toasts on the lock screen** — `LoadingScreen` mounts `Toast` with `createToastConfig(theme)` so success/error feedback matches the rest of the app while unauthenticated (no `AppContent` tree).
- **Manual “up to date” feedback** — when the user checks for updates from the version chip and the installed build already matches the latest GitHub release, a **success** toast confirms it.
- **`react-native-webview`** dependency (iOS Pods / Android autolink) for the marquee.
- **`services/LoadingQuotesCache.ts`** — parse `QUOTES.md`, persist payload in SQLite via `AppConfigRepository`, fetch/sync helpers.
- **`CONFIG_KEYS.LOADING_QUOTES_JSON`** in `AppConfigRepository` for cached quote JSON.

### Changed
- **Wallet Settings (advanced)** — developer / HD tuning (e.g. gap limit, scan range), clearer network switch confirmations, and a guard when developer mode is off so the wallet is not left on testnet unintentionally.
- **Loading screen polish** — safe-area and font handling for the manchette on iOS vs Android; unlock UI retains particles, logo/button motion, and biometric affordances alongside the ticker.
- **Package manager** — lockfile moved to npm (`package-lock.json`); `yarn.lock` removed; optional `.npmrc` for registry defaults.

### Fixed / hardening
- **Android TurboModule startup** — removed duplicate `@ReactMethod` `mpcSignPSBT` overload (explicit keyshare vs stored keyshare) that caused `Duplicate method name mpcSignPSBT` / JS runtime failure; **one** bridge method remains: PSBT signing with keyshare loaded from native secure storage (iOS `.m` / Swift aligned with Kotlin).
- **BBMTLib** — removed legacy single-key Bitcoin send / WIF signing helpers from `Tss` surface where superseded by MPC flows (smaller native API surface).

### Technical Details
- **Version**: `package.json` **3.1.0**; Android **`versionCode` 58** / **`versionName` 3.1.0**; iOS build **58** / **`MARKETING_VERSION` 3.1.0**.
- **New files**: `services/LoadingQuotesCache.ts`, `screens/loading/LoadingQuotesMarquee.tsx`, `screens/loading/loadingQuotesMarqueeHtml.ts`, `utils/compareSemver.ts`, `components/ParticlesErrorBoundary.tsx`, `.npmrc` (optional).
- **Modified files** (selection): `screens/LoadingScreen.tsx`, `screens/WalletSettings.tsx`, `services/repositories/AppConfigRepository.ts`, `services/mempoolApiBase.ts`, `android/.../BBMTLibNativeModule.kt`, `ios/BBMTLibNativeModule.swift`, `ios/BBMTLibNativeModule.m`, `BBMTLib/tss/btc.go`, `package.json`, `package-lock.json`, `ios/Podfile.lock`, `android/app/build.gradle`, `ios/BoldWallet.xcodeproj/project.pbxproj`.

---

## [3.0.7] - 2026-04-01

### Added
- **Update awareness on the loading screen** — checks GitHub `BoldWallet` releases for a newer tag than the installed app, with a version/build chip, optional update modal, and a quiet background check once the local version is known (manual check can still drive UI feedback).
- **Mempool REST base validation** — saving a custom Mempool API URL now probes `/blocks/tip/hash` (with timeout) so broken or mis-typed endpoints are caught before they are stored.
- **`mempoolApiBase` helpers** — shared normalization (`/api` suffix), canonical testnet base, `resolveStoredMempoolApiBase()` for wallet traffic, validation that testnet is not accidentally pointed at mainnet’s default host, and helpers to classify public mainnet mirror hosts vs private endpoints for failover behavior.
- **Non-secret keyshare metadata** — `saveKeyshareMetadata` / `getKeyshareMetadata` persist and read only public fields (committee keys, npub, paths metadata, etc.) via EncryptedStorage + SQLite mirror, so routine wallet logic avoids parsing the full MPC blob.
- **Native `getKeyshareNostrPrepJSON`** — minimal JSON for Nostr session/UI prep with the full keyshare read only inside native code.
- **`mpcSignPSBT` (server/MPC path)** — PSBT signing with keyshare loaded from secure storage on the native side, consistent with other MPC entry points.
- **`aesEncryptStoredKeyshare`** — encrypt using the keyshare loaded from RNES-compatible storage without passing plaintext through JS.
- **`transactionListUtils`** — pure helpers for mempool transaction sorting and amount breakdowns, with unit tests (`__tests__/transactionListUtils.test.ts`).
- **`types/keyshare.d.ts`** — `KeyshareMetadata` interface aligned with the metadata layer.

### Changed
- **MPC signing and sends: keyshare stays in native secure storage** — `mpcSendBTCWithUTXOs`, `nostrMpcSendBTC`, and `nostrMpcSignPSBT` no longer accept keyshare or `partyNsec` from JavaScript; iOS/Android read the blob from the same Keychain/Keystore layout as `react-native-encrypted-storage`. Legacy bridge APIs that passed full keyshare strings from JS were removed (`mpcSendBTC`, `nostrMpcSendBTCWithUTXOs` with JS keyshare).
- **`nostrMpcSendBTC`** — UTXO multi-path only; native loads `nsec` and signing material from stored keyshare.
- **Wallet and contexts use metadata first** — `WalletService`, `WalletHome`, `UserContext`, `WalletContext`, and pairing flows use `getKeyshareMetadata()` where a full secret parse is unnecessary; pairing screens call `saveKeyshareMetadata` when the full document is saved.
- **Mempool client configuration** — `WalletService` and related screens use `resolveStoredMempoolApiBase` and the new validation helpers for consistent API root selection and user feedback when editing endpoints.

### Fixed / hardening
- **iOS native keyshare handling** — staging buffers for bridge-supplied key material are zeroed where possible; improved recovery when JSON is huge or partially unparsable but `nsec` can still be extracted (e.g. regex fallback), with diagnostics for Nostr prep.
- **Loading screen particle animation** — `ParticlesErrorBoundary` disables heavy animation if rendering fails on low-end devices.

### Technical Details
- **Version**: `package.json` 3.0.7; Android `versionCode` 57 / `versionName` 3.0.7; iOS build 57 / `MARKETING_VERSION` 3.0.7.
- **New files**: `services/mempoolApiBase.ts`, `utils/transactionListUtils.ts`, `types/keyshare.d.ts`, `__tests__/transactionListUtils.test.ts`.
- **Modified files** (selection): `App.tsx`, `android/.../BBMTLibNativeModule.kt`, `ios/BBMTLibNativeModule.swift`, `ios/BBMTLibNativeModule.m`, `components/TransactionList.tsx`, `screens/LoadingScreen.tsx`, `screens/MobileNostrPairing.tsx`, `screens/MobilesPairing.tsx`, `screens/UserPreferenceScreen.tsx`, `screens/WalletSettings.tsx`, `screens/WalletHome.tsx`, `services/WalletService.ts`, `services/MempoolClient.ts`, `utils.js`, `context/UserContext.tsx`, `context/WalletContext.tsx`, `context/NetworkContext.tsx`.

---

## [3.0.6] - 2026-03-26

### Added
- **Addresses tab**: new dedicated `AddressesScreen` with receive/change HD rows (path, index, and address), per-row BTC/fiat balance, and direct open into `ReceiveModal`.
- **Address ordering modes**: added persisted list mode toggle (`AUTO` smart view vs `HD` derivation order) stored under `CONFIG_KEYS.ADDRESSES_VIEW_MODE`.
- **Address health tiers**: rows are classified as `Active`, `Used`, or `Unused` using UTXO presence, balance state, and last transaction activity metadata.
- **Load-more paging**: added "Show more" control that extends the HD index window by address pairs while keeping DB-first rendering.

### Changed
- **Smart sort behavior**: in `AUTO`, addresses are ordered by tier first, then recency (`lastActivity`), then derivation index, then receive-before-change.
- **Refresh semantics**: manual header refresh now explicitly invalidates visible balance/UTXO sync metadata and re-syncs one address at a time (DB-first update flow).
- **Receive UX from addresses list**: tapping a row performs targeted balance/UTXO sync for that address before opening the receive modal with fresh row data.
- **Addresses row visual polish**: improved index readability in dark mode and added a separator under the row header line for clearer grouping.

### Technical Details
- **Version**: `package.json` 3.0.6; Android `versionCode` 56 / `versionName` 3.0.6; iOS build 56 / `MARKETING_VERSION` 3.0.6.
- **New files**: `screens/AddressesScreen.tsx`, `assets/addresses-icon.png`.
- **Modified files** (selection): `App.tsx`, `context/UserContext.tsx`, `screens/WalletHome.tsx`, `screens/WalletSettings.tsx`, `services/WalletService.ts`, `services/repositories/WalletRepository.ts`, `services/repositories/TransactionRepository.ts`, `services/repositories/AppConfigRepository.ts`, `utils.js`.

---

## [3.0.5] - 2026-03-15

### Added
- **Lightweight tap-to-refresh** — tap on the cache indicator (and background SyncCoordinator cycles) now sync only the **active address set** (recent receive/change index window, UTXO holders, pending-tx addresses, current receive). Full sync runs only on **long-press** on the cache indicator (clear cache + HD discovery + full balance/tx rebuild).
- **`WalletService.getActiveAddressesWithPaths(network, addressType)`** — returns the subset of HD addresses used for lightweight sync: recent index window, addresses with UTXOs, addresses with pending txs, and current receive address.
- **`getWalletBalanceAggregate(..., activeOnly)`** — when `activeOnly` is true, balance sync uses the active set instead of the full HD list.
- **`versionbuild.sh`** — script to bump version and build across Android (`versionName`/`versionCode`), iOS (`MARKETING_VERSION`/`CURRENT_PROJECT_VERSION`), and `package.json`. Usage: `./versionbuild.sh <version> <build>` (e.g. `./versionbuild.sh 3.0.5 55`).

### Changed
- **`WalletHome.fetchData(activeOnly = true)`** — default tap-to-refresh and app-resume use lightweight sync; long-press reconstruction calls `fetchData(false)` for a full balance sync over all addresses.
- **SyncCoordinator** — `_syncBalances`, `_syncTxs`, and `_syncUtxos` now use `getActiveAddressesWithPaths()` for the address list (with fallback to full config list when active is empty). HD discovery and price sync unchanged.
- **TransactionList** — "Syncing transactions…" on unlock and refresh now uses the active address set for API sync (`syncAddressesAtomic` / `fetchTransactionsForAddresses`); display still uses the full wallet address list and DB cache.

### Technical Details
- **Version**: `package.json` 3.0.5; Android `versionCode` 55 / `versionName` 3.0.5; iOS build 55 / `MARKETING_VERSION` 3.0.5.
- **New file**: `versionbuild.sh`.
- **Modified files**: `screens/WalletHome.tsx`, `components/TransactionList.tsx`, `services/sync/SyncCoordinator.ts`, `services/WalletService.ts`, `android/app/build.gradle`, `ios/BoldWallet.xcodeproj/project.pbxproj`, `package.json`.

---

## [3.0.4] - 2026-03-15

### Added
- **Pure-TypeScript fee estimation (`feeUtils.ts`)** — fee calculation fully ported from Go to TypeScript, eliminating the native bridge round-trip during send flow. Covers UTXO selection (smallest-first), two-pass vbyte estimation for P2PKH/P2SH/P2WPKH/P2TR, dust-threshold enforcement, and change-output handling. Fee rates are fetched from the mempool API with a 30-second DB-backed cache (`fee_rates` table).
- **DB-level TTL freshness checks** — every syncer (`BalanceSyncer`, `UtxoSyncer`, `TransactionSyncer`, `PriceSyncer`) now checks `sync_metadata.last_synced_at` before making API calls; when data is fresh the network round-trip is skipped entirely and the cached DB result is returned, dramatically reducing redundant API traffic on app resume and screen transitions.
- **`SyncRepository.isFresh(entityType, entityKey, ttlMs)`** — generic freshness helper queried by all syncers and `WalletService` aggregate methods.
- **Host-independent API caching in `MempoolClient`** — cache keys are derived from the URL path only (`stripHost`), so switching between public mempool hosts (round-robin) still benefits from cached responses.
- **Round-robin failover for public API endpoints** — when the configured API base is a known public mempool host, `MempoolClient` automatically cycles through all available public hosts on failure, improving reliability without user configuration.
- **`MempoolClient.invalidateAll()`** — bulk cache eviction used during network/address-type switches.
- **`MempoolClient.evictInflight(urlPrefix)`** — targeted eviction of in-flight deduplication entries to force fresh requests on retry.
- **`ApiQueue.clear()`** — drops all pending (not yet started) jobs from the queue; called on network/address-type switch to prevent stale background work from the previous network bleeding into the new session.
- **Progressive HD index persistence** — `discoverHdIndexesForNetwork` now reads previously scanned addresses from `wallet_addresses` at the start and skips native key derivation + API calls for known indexes, resuming from the last gap position. New discoveries are progressively persisted via `walletRepository.upsertAddress()`.
- **Fast-switch for network/address-type changes** — `canFastSwitch` in `WalletSettings` checks `walletRepository.getHdState().restoreDone`; when `true`, `fastSwitch` updates config, stops old sync workers, clears the API queue, and navigates directly to `WalletHome` — bypassing the full `runRestoreIndexing` flow.
- **`Database.invalidateSyncMetadataForAddressType(network, addressType)`** — surgical invalidation that only deletes `sync_metadata` rows for the relevant addresses while preserving all cached balance, UTXO, and transaction data for instant display.
- **Synchronous DB-first initialization in `WalletHome`** — `address`, `addressType`, `selectedCurrency`, `isBlurred`, `walletAddresses`, and `walletAddressesReady` are all initialized from `appConfigRepository` and `walletRepository` in their `useState` calls, so the wallet UI renders immediately on unlock or address-type switch without showing a loading skeleton.

### Changed
- **`WalletHome` DB-first architecture enforced** — UI state is always read from SQLite via `refreshFromDB`; API calls write to DB only; `SyncCoordinator.onSyncComplete` triggers `refreshFromDB` to reflect background updates. Five redundant `useEffect` hooks removed.
- **`WalletHome` init no longer blocks on native calls** — `loading` state starts as `false` when cached data exists; the keyshare/native init runs in the background while the DB-seeded UI is already visible.
- **`walletAddressesReady` flip-flop eliminated** — `setWalletAddressesReady(false)` is now only called when `restoreDone` is `false` (actual HD discovery needed); when `restoreDone` is `true`, the DB-seeded address list stays visible while the fast cache-hit derive runs silently.
- **`TransactionList` preserves data across state transitions** — removed `setTransactions([])` when addresses are temporarily `undefined` during network/address-type switches; DB pre-populate no longer guarded by `!isFetching.current`, so cached transactions always show instantly regardless of live fetch status.
- **`UtxosScreen` price loading is DB-first** — synchronously reads cached price from `priceRepository.getCachedPrice()` on mount, then refreshes from API in background.
- **`SendBitcoinModal` fee estimation uses DB-cached UTXOs** — `getFee` fetches HD addresses and UTXOs from DB first; only falls back to a live API fetch if the DB is empty. Input-based cache guard (`lastFeeInputsRef`) prevents redundant re-estimation; debounced function stabilized with ref pattern.
- **`SyncCoordinator._syncUtxos`** now retrieves and passes `derivationPath` from `WalletService.getHdAddressesWithPaths()`, ensuring the `utxos` table has correct derivation paths for spend operations.
- **Network/address-type switch cleanup** — both `fastSwitch` and `runRestoreIndexing` now call `syncCoordinator.stop()` + `apiQueue.clear()` before proceeding, preventing stale background jobs from the previous network.
- **`WalletSettings` network toggle consistency** — optimistic UI update with revert on failure: `setIsTestnet` and `setActiveNetwork` are called immediately, then rolled back if `runRestoreIndexing` fails.
- **Per-key `AbortController` in `WalletService`** — `withTimeout` uses isolated abort controllers per operation instead of sharing one, preventing a single timeout from cascading across unrelated calls.
- **Dead code removed from `WalletHome`** — unused `updateAddressTypeModal`, `updateAddressForNetwork` functions and `getDerivePathForNetwork` import removed.

### Fixed
- **Balance showing 0 on UI after restore** — `fetchData` callback used `isInitializedRef.current` (ref) instead of `isInitialized` (stale closure), ensuring it runs as soon as initialization completes.
- **Stale in-flight deduplication in `MempoolClient`** — `evictInflight` clears cached promises before retry, forcing a fresh HTTP request instead of returning a stale dedup result.
- **Transaction list empty for ~90 seconds on app unlock** — three compounding issues fixed: (1) `walletAddressesReady` no longer flips to `false` when `restoreDone` is already `true`; (2) `TransactionList` DB pre-populate not blocked by `isFetching.current`; (3) existing transactions preserved during transient address `undefined` states.
- **Stale testnet sync jobs running after switching to mainnet** — `ApiQueue.clear()` now drops pending jobs and `SyncCoordinator.stop()` halts timers before navigation, preventing old-network work from bleeding through.
- **Fee estimation "No UTXOs available" error** — `SyncCoordinator` now passes `derivationPath` to `UtxoSyncer`, ensuring UTXO table entries have correct paths for spend operations.
- **Fee estimation UI flickering** — input-based cache guard prevents re-estimation when inputs haven't changed; stable debounce ref prevents timer resets on every render.
- **`UtxosScreen` price not loading from DB on mount** — added synchronous read from `priceRepository.getCachedPrice()` before async API refresh.
- **Lint warnings** — removed unused `error` bindings in catch blocks, unused function declarations, and stale eslint-disable comments.

### Technical Details
- **Version**: `package.json` 3.0.4; Android `versionCode` 54 / `versionName` 3.0.4; iOS build 54 / `MARKETING_VERSION` 3.0.4.
- **New file**: `services/feeUtils.ts` — `fetchFeeRates`, `detectAddressType`, `estimateVbytes`, `selectUtxos`, `pickRate`, `estimateFee`.
- **New DB table**: `fee_rates` (`id`, `rates_json`, `fetched_at`).
- **Modified files** (20): `components/TransactionList.tsx`, `components/TransportModeSelector.tsx`, `screens/MobileNostrPairing.tsx`, `screens/MobilesPairing.tsx`, `screens/SendBitcoinModal.tsx`, `screens/UtxosScreen.tsx`, `screens/WalletHome.tsx`, `screens/WalletSettings.tsx`, `services/ApiQueue.ts`, `services/Database.ts`, `services/MempoolClient.ts`, `services/WalletService.ts`, `services/repositories/SyncRepository.ts`, `services/sync/BalanceSyncer.ts`, `services/sync/PriceSyncer.ts`, `services/sync/SyncCoordinator.ts`, `services/sync/TransactionSyncer.ts`, `services/sync/UtxoSyncer.ts`.

---

## [3.0.3] - 2026-03-14

### Added
- **Periodic HD index re-discovery in `SyncCoordinator`** — background sync now includes automatic HD address discovery every 2 hours, ensuring change addresses and newly-used receive addresses are picked up across devices without manual intervention.
- **Force HD discovery on app launch** — the first `SyncCoordinator` cycle always runs `discoverHdIndexesForNetwork` regardless of staleness, guaranteeing correct indexes after code updates that fix derivation bugs.
- **HD discovery progress in `CacheIndicator`** — both automatic (SyncCoordinator) and manual (long-press) HD discovery now report status ("Discovering addresses…", "Scanning receive/change addresses…") via `onSyncStatus` callback, displayed in the CacheIndicator shimmer bar.
- **Long-press full wallet reconstruction** — long-pressing `CacheIndicator` on WalletHome or UtxosScreen now performs a complete nuke-and-rebuild: clears all cached wallet DB data (transactions, balances, UTXOs, sync cursors, pending txs), flushes in-memory API and address caches, re-discovers HD indexes from the blockchain, and re-fetches all data fresh.
- **`CacheIndicator` `onLongPress` prop** — the component now accepts an optional `onLongPress` handler, forwarded to the underlying `AppPressable`.
- **`TransactionRepository.ensureAddressLinks`** — new bulk `INSERT OR IGNORE` method that backfills `transaction_addresses` rows for known transactions, ensuring every tx returned by the API is linked to its real Bitcoin address.
- **`Database.clearWalletCacheData()`** used by long-press — selective wipe of all fetched data while preserving `hd_state` so discovery has correct indexes as a baseline.

### Fixed
- **Missing transaction on cross-device sync** — transactions could be invisible when their txid existed in the `transactions` table (from a prior synthetic-key write or migration) but lacked a `transaction_addresses` link to the real Bitcoin address. The `TransactionSyncer` now backfills address links for every known txid it encounters from the API, in both `syncAddressesAtomic` and `syncAddress`.
- **Stale synthetic transaction cache hiding new data** — `transactionsFromCacheForWallet` previously read from a synthetic cache key (`wallet_txs_<network>_<addressType>`) first; if that had stale data from a prior session, newly-synced transactions were invisible. The method now queries by real HD addresses first (the authoritative source written by `TransactionSyncer`), falling back to the synthetic key only when the keyshare is unavailable.
- **`TransactionSyncer` two-phase forward-pass** — always fetches the newest page (`/txs`, no cursor) before falling back to the stored cursor for backfill, ensuring transactions confirmed after the last sync are discovered.
- **Confirmation status overlay from DB** — `getTxs` and `transactionsFromCacheForWallet` overlay authoritative `is_confirmed`, `block_height`, `block_time` from the DB onto parsed `rawJson`, preventing stale "Consolidating" labels on already-confirmed transactions.

### Changed
- **`transactionsFromCacheForWallet` priority inverted** — real HD address query (via `getTransactionsForAddresses`) is now the primary path; the synthetic wallet-level cache key is the fallback for early-boot scenarios when the keyshare is not yet available.
- **`SyncCoordinator` now manages HD discovery lifecycle** — moved periodic re-discovery from a `WalletHome` `useEffect` into `SyncCoordinator._syncAll`, with configurable `HD_DISCOVERY_STALE_MS` (2 hours) and `onAddressesChanged` callback to update the UI address list.

### Technical Details
- **Version**: `package.json` 3.0.3; Android `versionCode` 53 / `versionName` 3.0.3; iOS build 53 / `MARKETING_VERSION` 3.0.3.
- **Modified files**: `services/sync/TransactionSyncer.ts`, `services/sync/SyncCoordinator.ts`, `services/WalletService.ts`, `services/repositories/TransactionRepository.ts`, `components/CacheIndicator.tsx`, `screens/WalletHome.tsx`, `screens/UtxosScreen.tsx`.

---

## [3.0.2] - 2026-02-28

### Added
- **SQLite persistence layer** — full migration from file-based `LocalCache` to a WAL-mode SQLite database (`@op-engineering/op-sqlite`) as the single source of truth for all wallet data.
  - **Repository pattern**: `AppConfigRepository`, `WalletRepository`, `BalanceRepository`, `TransactionRepository`, `UtxoRepository`, `PriceRepository`, `SyncRepository` — each owns its table schema and CRUD operations.
  - **Background sync infrastructure**: `SyncCoordinator` orchestrates `BalanceSyncer`, `TransactionSyncer`, `UtxoSyncer`, and `PriceSyncer`; runs on foreground + configurable intervals; failures are silent and retried on next foreground event.
  - **Database-first rule enforced everywhere**: `API → write DB → UI reads DB`. UI never reads directly from API responses; any API error falls back to cached DB state.
- **Central API Queue (`ApiQueue`)** — global singleton that serializes all logical API operations (balance, price, UTXOs, transactions) so they execute one at a time; subscribers are notified with the running operation label and progress for UI status display.
- **Atomic sync operations** — `BalanceSyncer`, `UtxoSyncer`, and `TransactionSyncer` now collect all address data in memory and only commit to DB when **every** address succeeds; on any failure nothing is written (`BalanceSyncError`, `UtxoSyncError`, `TxSyncError`), preserving data consistency.
- **429 rate-limit retry with backoff** — new `rateLimitRetry` module: automatic retry on HTTP 429 (up to 2 retries / 3 attempts), respects `Retry-After` header (1–120 s), inter-address throttling delay (300 ms) to reduce rate-limit triggers; applied across all syncers.
- **`MempoolClient` `Retry-After` support** — parses `Retry-After` header (integer seconds or HTTP-date) from 429 responses, exposes `retryAfterSeconds` on `MempoolResponse`.
- **Progress indicators** — `CacheIndicator` and `RestoringIndexesModal` now show `current/total` progress (e.g. "3/5") during multi-address sync operations; progress floats right in `CacheIndicator`.
- **CacheIndicator status messages** — shows the currently running `ApiQueue` operation label (e.g. "Fetching balance…", "Fetching fiat rate…") instead of generic "Refreshing...".
- **Descriptive sync failure toasts** — specific Toast messages for each sync type ("Could not fetch balance", "Could not fetch UTXOs", "Could not fetch transactions") with "Using cached data." fallback, replacing generic "Sync failed".
- **Atomic wallet reset + reindex + pre-sync** (`runRestoreIndexing` in WalletSettings): the entire pipeline — HD index discovery, balance sync, transaction sync, UTXO sync, and aggregate balance computation — must succeed fully before navigating to WalletHome. On any failure the function throws, the caller shows a `Toast` error, and navigation is aborted (rollback semantics).
  - `RestoringIndexesModal` now shows a `phase` label and progress during post-discovery sync steps ("Syncing balances… 3/5", "Syncing transactions…", "Syncing UTXOs…").
  - All callers (network switch, address-type switch, Clear Cache) wrapped in `try/catch` with descriptive error toasts; navigation only fires after full success.
- **Aggregate balance pre-computed and persisted** after the balance sync phase of `runRestoreIndexing`; WalletHome reads the pre-computed row on first render via `getCachedAggregateBalance` with no extra API call.
- **Balance DB-first floor guard** — when the fresh API returns 0 BTC, `fetchData` cross-checks against the stored DB aggregate to prevent transient 0-balance display (e.g. right after device unlock when iOS Keychain is still initialising).
- **Pre-skeleton DB balance seed** — on cold start, balance is read synchronously from DB and set in state before the loading skeleton appears, eliminating flash of `0` or `'-'`.
- **`Database.clearWalletCacheData()`**: selective clear that wipes fetched data (`address_balances`, `utxos`, `transactions`, and related tables) while preserving `hd_state` and `wallet_addresses`; used for network/address-type switches so discovery always has the previous correct indexes as a baseline.
- **UTXO `block_time` persistence**: `utxos` table now stores `block_time`; `StoredUtxo`, `UtxoRepository.replaceUtxosForAddress`, and `storedToUtxoWithPath` propagate the value end-to-end so the "Confirmed / Unconfirmed" label in `UtxosScreen` matches the summary card.
- **Historical vs. current fiat prices for transactions**: confirmed transactions use the block-time historical rate from `PriceRepository`; pending/unconfirmed transactions fall back to the current live `btcRate`; `TransactionList` fetches missing historical rates in batch.
- **Full wallet reset on `ShowcaseScreen` load**: clears all SQLite wallet tables, in-memory and HTTP caches, and relevant `EncryptedStorage` preference keys (preserving `keyshare`) so each new import starts from a guaranteed clean state.
- **LoadingScreen version:build** — app version and build number displayed at the bottom center of the loading screen.
- **Mempool Playground: GET Historical Price** — new endpoint for querying BTC price at a given Unix timestamp with currency parameter.

### Changed
- **UtxosScreen dedicated header style** — top summary card uses a new `utxoHeaderStyle` with glassmorphism effects, dedicated padding, theme-aware text colours for dark/light mode, and proper border/shadow; replaces reuse of `walletHeaderStyle`.
- **UtxosScreen refresh via `UtxoSyncer`** — replaced the manual per-address fetch loop with `utxoSyncer.syncAddresses`, ensuring 429 retry, inter-address throttling, and atomic write benefits.
- **UTXO derivation path right-aligned** — chain badge row uses `flexDirection: 'row'` with `justifyContent: 'space-between'`; derivation path floats right.
- **TransactionList atomic sync via `ApiQueue`** — multi-address transaction refresh uses `transactionSyncer.syncAddressesAtomic` through the `ApiQueue`, showing "Fetching transactions…" status in `CacheIndicator`.
- **`WalletService` atomic balance writes** — `getWalletBalanceAggregate` collects all per-address balances in memory and writes them atomically; when the address list is empty (keyshare unavailable), falls back to cached aggregate instead of returning 0.
- **`MempoolClient` TTL adjustments** — default TTL set to **15 s** for balance/UTXO/transaction endpoints; historical price cache extended from 7 days to **30 days**; fee-rate endpoint at **30 s**.
- **WalletHome balance always visible**: balance text is shown from the first frame using a pulsing `Animated.View` opacity during loading; the balance is never replaced with a shimmer or blank slot.
- **Instant balance on lock/unlock**: `reinitializeWallet` now reads `balanceRepository.getBalance('aggregate_…')` synchronously at startup — before any `await` — so the cached BTC (and fiat if `btcRate` is already in state) is painted in the same render batch as the loading start; no flash of `0` or `'-'`.
- **Transaction list merge-not-replace**: API results are merged into existing state using `sortTxs`; the list count can only grow, never shrink, even on partial API responses.
- **`runRestoreIndexing` cache invalidation order**: `mempoolClient.invalidateAll()` and `ws.invalidateAddressCache()` are flushed **before** `discoverHdIndexesForNetwork` so every address-used check hits the network with fresh data.
- **`WalletSettings` network toggle**: now wrapped in `try/catch`; sets `newNetwork` (not `activeNetwork`) in navigation reset to prevent stale-closure bug.
- **Mempool Playground dropdown**: dark mode background explicitly uses `cardBackground` for better visibility.
- **WalletHome `CacheIndicator` refresh** — "Tap to refresh" now triggers `fetchData` (balance + price via ApiQueue) followed by transaction list refresh, instead of only refreshing transactions.
- **Focus guard against duplicate fetches** — `useFocusEffect` checks both `isReinitInProgressRef` and `isFetchInProgressRef` to prevent racing parallel fetches.

### Fixed
- **Fiat currency reset on cold start**: user's selected currency (e.g. EUR) was overwritten to USD on every app restart; the initialisation code now only defaults to USD when no preference is saved.
- **Balance zeroing on refresh**: `getWalletBalanceAggregate` now persists per-address balances atomically and falls back to the stored aggregate on any single-address failure; a complete API failure returns the cached aggregate instead of `0.00000000`.
- **Transaction count decreasing after refresh**: `setTransactions` uses a functional update that merges API results with existing state; transactions are inserted with `INSERT OR IGNORE` / UPSERT so rows can only accumulate.
- **TransactionSyncer not truly atomic**: on `!res.ok` (e.g. 429 after retries), the old code would `break` and still write partial data; now throws `TxSyncError` so nothing is written.
- **UTXO screen random / empty entries**: eliminated by always writing API responses to DB per-address and then reading the full address set from DB as the final source; partial API failures no longer produce half-populated lists.
- **Fiat price always showing "-"**: fixed a `keysToFetch` regex mismatch that prevented historical rate fetches; block-time is now stored directly in a `Map` and looked up without regex parsing.
- **Wallet reindex instant-close + 0 balance**: `clearWalletCacheData()` (not `clearWalletData()`) preserves `hd_state` during switches, so discovery uses prior correct indexes as a baseline; discovery failures abort navigation rather than landing on WalletHome with empty state.
- **UTXO confirmed/unconfirmed mismatch**: `block_time` is now written to the `utxos` table and read back through `storedToUtxoWithPath`; the summary count and the list label now agree.
- **`UtxoRepository.getUtxosForNetwork` address-type filtering**: fallback query accepts an optional `addressType` and filters by `derivation_path` prefix so only UTXOs relevant to the active HD wallet type are returned.
- **MobilesPairing modal close navigation**: closing the signed TX broadcast modal (Copy/Share/Broadcast) now navigates back to the previous screen instead of leaving the user stranded.

### Technical Details
- **Version**: `package.json` 3.0.2; Android `versionCode` 52 / `versionName` 3.0.2; iOS build 52 / `MARKETING_VERSION` 3.0.2.
- **New files**: `services/Database.ts`, `services/LocalCacheMigration.ts`, `services/repositories/` (6 repositories), `services/sync/` (`BalanceSyncer`, `TransactionSyncer`, `UtxoSyncer`, `PriceSyncer`, `SyncCoordinator`), `services/ApiQueue.ts`, `services/sync/rateLimitRetry.ts`.
- **`StoredUtxo` interface**: added `blockTime: number | null`; `utxos` DDL adds `block_time INTEGER` with an `ALTER TABLE … ADD COLUMN` migration guard.
- **`RestoringIndexesModal`**: new optional `phase?: string` and `progress?: { current: number; total: number }` props; title switches between "Restoring indexes" and "Syncing wallet" depending on phase.
- **`CacheIndicator`**: new optional `statusMessage?: string` and `progress?: { current: number; total: number }` props; progress displayed right-aligned.
- **`PendingTxData` interface**: typed interface for pending transaction objects shared between `TransactionRepository` and `TransactionList`.
- **Error classes**: `BalanceSyncError`, `UtxoSyncError`, `TxSyncError` — each carries `failedAddress` for targeted diagnostics.
- **`ApiQueue`**: `ApiQueueState` includes `label` and optional `progress`; `enqueue<T>(label, job)` returns `Promise<T>`; subscribers notified on start/complete/error.
- **`rateLimitRetry`**: `with429Retry<T>(label, request)`, `sleep(ms)`, constants `RATE_LIMIT_DELAY_MS` (5 s), `MAX_429_RETRIES` (2), `INTER_ADDRESS_DELAY_MS` (300 ms).
- **`MempoolResponse<T>`**: added `retryAfterSeconds?: number`; `parseRetryAfter(value)` handles both integer-seconds and HTTP-date formats.

## [3.0.0] - 2026-03-04

### Added
- **HTTP caching layer** (`MempoolClient`): In-memory cache wrapping all `fetch` calls to mempool.space; per-endpoint TTL (30 s default, 5 min for immutable tx details, 60 s for fee rates and BTC price); in-flight request deduplication prevents duplicate concurrent fetches; only HTTP-200 responses are cached; `invalidate(prefix)` and `invalidateAll()` for manual eviction.
- **Universal 10-second API timeout**: Every outbound `fetch` through `MempoolClient` is capped at 10 s via `AbortController`; caller signals are combined using a React Native–compatible `combineSignals` helper.
- **Balance via address-stats endpoint**: `getWalletBalanceAggregate` now uses `GET /api/address/:address` (`chain_stats` + `mempool_stats`) instead of fetching full UTXO arrays — responses are ~50× smaller and are fully cached through `MempoolClient`. Formula: `(chain_stats.funded − chain_stats.spent) + (mempool_stats.funded − mempool_stats.spent)` per address.
- **Confirmed / unconfirmed balance breakdown in `WalletBalance`**: `pendingSats` field exposes the net mempool delta (positive = incoming unconfirmed, negative = outgoing unconfirmed) alongside the total balance.
- **WalletHome pending chip**: When `pendingSats ≠ 0`, a small amber pill is shown below the fiat balance (`⏳ +X.XXXXXXXX BTC incoming` / `⏳ X.XXXXXXXX BTC outgoing`); hidden while loading or in privacy-blur mode.
- **UtxosScreen balance summary card**: Static card pinned above the scrollable UTXO list showing Total, ✓ Confirmed, and ⏳ Pending balances with BTC, fiat, and UTXO counts; computed locally from the already-loaded UTXO set (zero extra API calls).
- **Multi-path HD wallet (no-address-reuse)**: Full support for per-address indexing and spending across receive and change paths.
  - **WalletService**: Aggregate balance and UTXO fetch across all HD addresses; `getHdAddressesWithPaths` with in-memory cache; `fetchUtxosWithPaths` with sequential API calls and empty-address skip cache; `fetchMoreTransactionsForAddresses` for cursor-based multi-address transaction pagination.
  - **HdIndexService**: Centralized HD index management; discovery uses `GAP_LIMIT` and `MIN_SCAN_INDEX`; runtime address range based on `max(externalIndex, maxUsedExternal)` and `changeIndex`.
  - **Receive**: Restoring-indexes flow; receive index advances only when current address is used; receive button shows busy state while computing next address.
- **Multi-path UTXO spend and fee estimation**:
  - **BBMTLib (Go)**: `SpendingHashWithUTXOs` for deterministic spending hash from a pre-fetched UTXO set; `estimateFeeWithUTXOs`; sequential API behavior and improved logging in fee/UTXO paths.
  - **Native bridges**: iOS/Android expose `spendingHashWithUTXOs`; Send flow uses multi-path UTXOs for fee and spending hash.
- **Transaction list and details**:
  - **TransactionList**: Multi-address transaction list with per-address cursor pagination; consolidation (1 internal output) vs rebalancing (2+ internal outputs) labels; animations for Sending/Receiving/Consolidating/Rebalancing; derivation path in details only (no Ix row in list).
  - **TransactionDetailsModal**: Inputs/outputs flow diagram (PSBT-style); internal (ours) outputs highlighted with theme accent; summary bar with fee; address path map for paths.
- **Pairing screens**: Inputs/outputs flow in MobilesPairing and MobileNostrPairing; “Signing Path” instead of “From Address”; network badge and flow diagram aligned.
- **RestoringIndexesModal**: Dedicated modal for index discovery progress.
- **Deterministic co-signing via QR (changeAddress field)**: The send-bitcoin QR now encodes a 9th field (`changeAddress`); both the sender and the scanning device use the identical pre-computed change output in UI preview and in the native MPC call. `decodeSendBitcoinQR` / `encodeSendBitcoinQR` are fully backward-compatible with v1–v4 QRs (3–8 fields).
- **Change address derivation path in outputs preview**: If a transaction output is the wallet's change address, its HD derivation path (e.g., `m/84'/0'/0'/1/3`) is displayed below the address in both MobilesPairing and MobileNostrPairing; `WalletService.getNextChangeAddressWithPath` returns `{address, path}` as a single atomic call.
- **Address shortening in transaction previews**: All Bitcoin addresses in the inputs/outputs flow on MobilesPairing and MobileNostrPairing are displayed in a compact “first 4…last 4” format (e.g., `bc1q…xyz1`) via a new `shortenAddress` utility in `utils.js`.
- **Abort functionality in MobileNostrPairing**: Full abort support added to the Nostr co-signing modal — abort button in the in-progress modal, `nostrAbortRef` reset at the start of each signing session, mid-flow abort checks after raw TX is produced, and suppressed error alerts when the user aborts intentionally; behaviour is now consistent with MobilesPairing.

### Changed
- **`TransactionList`**: Migrated from `axios` to `MempoolClient`; manual `timeoutPromise` race removed (timeout now enforced inside `MempoolClient`).
- **WalletHome balance rendering**: `ActivityIndicator` spinners replaced with a `react-native-reanimated` shimmer animation while balances load; fiat balance derived via `useMemo` from `balanceBTC × btcRate` to prevent the 0-BTC / non-zero-fiat display mismatch.
- **Mempool API**: All WalletService calls to mempool.space (UTXOs, transactions) are sequential/synchronous to avoid rate limits and non-determinism.
- **SendBitcoinModal**: Passes `activeNetwork` (e.g. testnet3) to WalletService; fee estimation uses multi-path UTXOs and native `estimateFeeWithUTXOs` with fallback.
- **UtxosScreen / WalletHome**: Use aggregate balance and multi-address–aware flows.
- **BBMTLib build**: `build.sh` banner and note for Go 1.25 taggedPointerPack; FIPS check and toolchain steps unchanged.
- **FIPS Android (Dockerfile.fips and fips-android.sh)**:
  - `WORKDIR /workspace` so `docker run -v $(pwd):/workspace ./build.sh` runs against mounted source; `-w /workspace` in script.
  - BuildKit cache mounts: dnf, Go tarball, Android SDK download and per-platform install cache, Go modules/gomobile.
  - Platform default: `linux/arm64` on Apple Silicon (avoids Go 1.25 taggedPointerPack under QEMU), `linux/amd64` elsewhere; optional `FIPS_ANDROID_PLATFORM` override.
  - Run-from-BBMTLib check so `build.sh` exists in mounted dir.

### Fixed
- **Receive flow address mismatch**: `getCurrentReceivePathInfo` now atomically derives and returns `{path, index, address}` in one call; `WalletHome` passes the address from this combined result to `ReceiveModal`, eliminating QR flicker and stale-address display when advancing to a new receive index.
- **Receive index**: No longer advances on network errors; discovery records partial/failed state without bumping indexes; `bumpExternalIndexIfCurrentUsed` only when address is actually used.
- **Fee estimation**: Multi-path UTXO set used for native fee estimation; “insufficient funds” handling and logging aligned with multi-path.
- **Transaction list**: Removed legacy single-address consolidation detection and Ix row; correct merge/sort for multi-address pagination.
- **Scanning device UTXO mismatch / session stall**: The scanning device now populates both the UI preview and the native MPC signing call directly from the UTXOs embedded in the QR code (enriched with `scriptpubkey` via a targeted API call); previously the scanner re-fetched UTXOs independently, causing mismatches that stalled co-signing sessions.
- **Transaction inputs not shown on scanning device**: The `txPreview` effect now uses `route.params.utxosJson` when available, bypassing a cold-cache `fetchUtxosWithPaths` call that returned empty results on the scanner.
- **Inconsistent change address between devices**: The sender’s pre-computed change address is now threaded end-to-end — from `SendBitcoinModal` → `WalletHome` → QR field 9 → `processScannedQRData` → `navigationParams` → pairing screens → native MPC call — guaranteeing both devices sign with the same change output.

### Technical Details
- **Version**: `package.json` 3.0.0.
- **New file**: `services/MempoolClient.ts` — `MempoolClient` class; `MempoolResponse<T>` interface; `buildKey`, `ttlForUrl`, `combineSignals` helpers; singleton `mempoolClient` export.
- **`WalletBalance` interface**: Added optional `pendingSats?: number` (backward-compatible with cached entries).
- **BBMTLib**: `go.mod`/`go.sum`; `tss/btc.go` (SpendingHashWithUTXOs, fee/UTXO); `tss/mpc_nostr.go`; iOS/Android native module updates; `Dockerfile.fips` (Go 1.25.x, TARGETARCH, cache mounts, WORKDIR /workspace).
- **Context**: UserContext/WalletContext and utils.js updates for tabs and routing where applicable.
- **QR format v5**: `encodeSendBitcoinQR` / `decodeSendBitcoinQR` in `utils.js` extended to 9 fields; `TransportModeSelector` passes `changeAddress`; `WalletHome.processScannedQRData` extracts and stores it in `pendingSendParams`.
- **`shortenAddress` utility** (`utils.js`): Returns first 4…last 4 characters for addresses longer than 8 chars; used across pairing screen previews.
- **`WalletService.getNextChangeAddressWithPath`**: New method returning `{address, path}`; `getNextChangeAddress` delegates to it for backward compatibility.

## [2.2.0] - 2026-02-15

### Added
- **FIPS 140-3 (SP 800-90A DRBG) compliance**: Optional FIPS-approved build for BBMTLib and Docker.
  - **BBMTLib**: `build.sh` supports `GOFIPS140=v1.0.0` (default) or `GOFIPS140=off`; FIPS mode uses SP 800-90A DRBG with mixed entropy; requires Go 1.24+.
  - **Docker**: `Dockerfile.fips` and Red Hat UBI9-based FIPS build; `Dockerfile` passes through build args for FIPS.
  - **Android**: `fips-android.sh` and Gradle integration for FIPS-aware native build.
  - **CI**: Build and test pipeline checks FIPS capability and `go mod tidy` cleanliness.
- **Bold Wallet Chrome extension**: Device tab and Wallet home improvements.
  - **Device tab**: In the “Bold Web • Extension” section, added a link to install the Bold Wallet Chrome extension (Chrome Web Store).
  - **Wallet home**: Replaced the extension-pairing system Alert with a dedicated **Extension Pairing** modal: step-by-step explanation, Confirm/Cancel, and theme-aware typography (AppText, light/dark).

### Changed
- **BBMTLib build**: `build.sh` hardened (set -euo pipefail), FIPS and environment checks, `go mod tidy`/download/verify; gomobile/gobind validation.
- **Lint**: Resolved inline-style warnings in `ExtensionPairingModal` and `KeyshareInfoContent`; removed unused imports in `MobilesPairing`, `SignedPSBTModal`, and `UserPreferenceScreen`.

### Technical Details
- **Version**: `package.json` 2.2.0; Android/iOS version bumps as applicable.
- **BBMTLib**: `go.mod`/`go.sum` updates; README documents FIPS build and randomness behavior.

## [2.1.15] - 2026-02-05

### Changed
- **Send Bitcoin: sats-aware amount input**: `SendBitcoinModal` now respects the BTC/Sats toggle from Wallet Home for the main amount field, including label/placeholder (“Amount in sats” vs “Amount in BTC”), numeric keyboard selection, and Max behavior, while keeping all internal math in BTC and sending in sats.
- **Send Bitcoin: fee estimation UX**: Added consistent fee error handling with a unified “Fee Estimation Error” dialog that offers Retry/Cancel; prevents overlapping fee requests (Max is disabled while estimating), and ensures no alerts or side effects fire once the modal is closed or unmounted.
- **Send Bitcoin: address validation**: Uses network-aware validation via `validateBitcoinAddressEnhanced` so fee estimation, Max, QR imports, and send confirmation all require an address valid for the currently selected network, with inline error messaging.
- **Static QR copy behavior**: The “Scan on another device to auto fill” QR in `TransportModeSelector` is now explicitly non-copiable via `copyDisabled`, while other QR usages remain copiable by default.

### Fixed
- **Device QR toast ordering**: Resolved a Toast host conflict so QR-related toasts on the Devices screen now appear above their modals (no longer hidden underneath overlays).

### Technical Details
- **Version bump**: Updated Android `versionCode`/`versionName`, iOS `CURRENT_PROJECT_VERSION`/`MARKETING_VERSION`, and `package.json` to `2.1.15`.

## [2.1.14] - 2026-02-03

### Added
- **Settings sections and subsections**: Reorganized Settings into clear groups
  - **App**: Theme, Balance Display, Haptics, Storage, App Icon (Android)
  - **Wallet**: Security, Address Type (with address-type-icon), Network providers, Nostr Relays
  - **Advanced**: Wallet tab, UTXOs tab, PSBT, Mempool Playground, Dev Debug, Font Testing
  - **Info**: Legal and About under a single “Info” section header
- **Tab visibility toggles (Advanced)**: User can show/hide tabs; preferences persisted
  - Wallet tab toggle (default on)
  - PSBT tab toggle (default off)
  - UTXOs tab toggle (default off)
  - Mempool Playground (Play) tab toggle (default off)
- **Active tab priority on load**: Wallet → PSBT → Device (only if toggled on)

### Changed
- **Address Type**: Uses `address-type-icon.png` in Settings
- **UTXOs tab**: Uses `utxo-icon.png` in tab bar (replacing out-icon)
- **Tab bar labels**: Auto-shrink to fit (bounded width, `adjustsFontSizeToFit` on iOS); smaller base font on Android; icon wrapper in StyleSheet (lint)
- **Tab bar icon**: Slight inset so UTXO icon (and others) are not trimmed at top
- **Lock / reopen**: `UserProvider` wraps both lock screen and main content so tab preferences and last-active tab persist across lock/unlock (e.g. reopening stays on PSBT when PSBT was active)

### Technical Details
- **UserContext**: `showWalletTab`, `showPsbtTab` (default off), `showMempoolPlayground` (default off), `showUtxosTab` (default off); load/save via LocalCache (`wallet_tab_enabled`, `psbt_tab_enabled`, `mempool_playground_enabled`, `utxos_tab_enabled`)
- **utils.js**: `getResetToMainTabsWallet` / `getResetToMainTabsPSBT` accept `showWallet`; routes omit Wallet/PSBT when toggled off; selected index follows priority Wallet → PSBT → Device
- **App.tsx**: Tab.Screen for Wallet/PSBT conditional on `showWalletTab`/`showPsbtTab`; `initialRouteName` = first available of Wallet, PSBT, Device; `UserProvider` moved to wrap lock + main content
- **WalletSettings**: `SettingsSectionGroup` for section headers; Advanced holds Wallet tab, UTXOs, PSBT, Playground, Dev Debug, Font Testing; Info holds Legal and About

## [2.1.13] - 2026-02-01

### Added
- **Bottom Tab Navigation**: New tab-based navigation for main app areas
  - Four tabs: Device, Wallet, PSBT, Settings — direct access without drilling through stack
  - Custom tab bar with theme-aware icons (Device, Wallet, Cosign, Settings)
  - Floating lock FAB (bottom-right) for quick lock, with platform-specific styling
  - Main content (Wallet, PSBT, Settings) lives in tabs; pairing flows remain in stack
- **Device Tab / DeviceScreen**: Dedicated screen for device and keyshare management
  - New Device tab as first-class destination for keyshare info, backup, and device-related actions
  - Replaces deep navigation from Wallet/Settings for device operations
- **Toast Notifications**: App-wide toast feedback
  - Integrated `react-native-toast-message` with theme-aware `createToastConfig`
  - Used for copy confirmations, success/error feedback, and debug badges
  - Toast wrapper in App root with correct z-index and pointer-events
- **Address Type Modal**: Dedicated modal for address type selection/display
  - `AddressTypeModal` component for choosing or viewing address type (Legacy, SegWit Native, SegWit Compatible)
  - Used in WalletHome and flows that depend on address type (e.g. after network change)
  - Integrates with `updateAddressTypeModal` for network-driven address updates
- **AppPressable Component**: Reusable pressable for consistent touch UX
  - New `AppPressable` with variants (default, strong, none) and optional haptic feedback
  - Replaces `TouchableOpacity` across modals, settings, pairing, and wallet screens
  - Unified opacity and feedback behavior app-wide
- **Keyshare UI Refactor**: Backup and info split from legacy KeyshareModal
  - `BackupKeyshareModal` and `KeyshareInfoContent` for backup and detailed keyshare info
  - `KeyshareModal.tsx` removed; functionality consolidated into BackupKeyshareModal and KeyshareInfoContent
  - Clearer separation between “backup” and “info” use cases

### Changed
- **Navigation Structure**: Stack now wraps MainTabs (Device, Wallet, PSBT, Settings)
  - Welcome, Devices Pairing, Nostr Connect, and User Preferences remain stack-only
  - Home/PSBT/Settings moved into tab navigator with per-tab headers
- **Header / Network Provider**: Network provider row tappable; optional settings callback
  - `HeaderNetworkProvider` supports `onPress` and `onSettingsPress` for provider/settings access
  - Side button width standardized (`SIDE_BUTTON_WIDTH`) for layout symmetry
- **Theme and Controls**: Switch and warning colors aligned with theme
  - Switch colors use theme palette for light/dark mode
  - Warning colors consolidated in theme; removed hardcoded values and `warningBg`
  - WalletSettings styles made reactive to theme changes (fixes Android theme switch)
- **Debug Logging**: Session-based debug with safe console restore
  - When enabling debug, original console methods restored before use, then re-applied
  - Exported `setDebugLoggingEnabled` / `isDebugLoggingEnabled` for WalletSettings
  - Avoids “logging enabled” message being dropped when console was previously disabled

### Fixed
- **Network Routing for QR Scanning**: Correct routing when opening QR scanner from different contexts (e.g. Send vs Receive)
- **Android Exit Button Styling**: Styling and behavior of exit/back button in relevant screens (e.g. pairing/QR) corrected
- **WalletSettings Theme Reactivity**: Force re-render on Android when theme changes so styles update immediately
- **TSS / Nostr**: LocalStateNostr type restored; mutex deadlock fixes in Nostr/TSS layer (mpc_nostr, relay, etc.)
- **Docs**: Removed obsolete `docs/BITCOIN_DISPLAY_PLAN.md`

### Technical Details
- **Dependencies**: `@react-navigation/bottom-tabs`, `react-native-toast-message` added; `utils/toastConfig.tsx` for theme-aware toast config
- **New/Refactored Components**: `DeviceScreen`, `AddressTypeModal`, `AppPressable`; `BackupKeyshareModal` + `KeyshareInfoContent`; tab bar icons and `TabBarButton` in App
- **App.tsx**: MainTabs with tab bar, lock FAB, Toast wrapper; debug logging tied to `debugLoggingEnabledRef` and native log listeners
- **BBMTLib**: btc.go, hooks.go, interfaces.go, mpc.go, mpc_nostr.go, relay.go, logs.go updates; localstate_nostr cleanup
- **Version**: 2.1.13 (package.json); build numbers updated for iOS/Android as applicable

## [2.1.12] - 2026-01-25

### Added
- **Custom Font System**: Professional typography with Inter and JetBrains Mono fonts
  - Inter font family for UI text (Regular, Medium, SemiBold weights)
  - JetBrains Mono font family for technical content like Bitcoin addresses (Regular, Medium, Bold weights)
  - New font system with proper font family mappings and weight-to-family conversion
  - Font comparison and verification components for testing and validation
  - Automated font download scripts and comprehensive documentation
  - Font assets properly linked for both iOS and Android platforms
  - Enhanced typography consistency across all screens and components
- **Mempool Privacy Configuration**: New user preference screen for enhanced privacy
  - Custom mempool.space API endpoint configuration during wallet setup
  - Privacy-focused feature to reduce third-party tracking of Bitcoin addresses
  - API endpoint validation with automatic URL normalization
  - Option to skip configuration and use default public mempool servers
  - Settings integration for changing API endpoint after wallet creation
  - Educational information about privacy benefits of self-hosted mempool servers
- **Comprehensive Icon Asset Library**: Added 50+ new icon assets for improved UI consistency
  - Icons for settings, actions, network status, and wallet features
  - Theme-aware icon support with inverted variants for dark mode
  - Consistent icon styling across all screens and components
- **User Preference Screen**: New onboarding screen for privacy configuration
  - Clean, professional UI with privacy-focused messaging
  - API endpoint input with validation and error handling
  - Skip option for users who prefer default settings
  - Integrated into app navigation flow
- **Settings: Wallet Balance Formatting Option**: New user preference for balance display formatting
  - Toggle between raw numbers and formatted display with thousand separators
  - Better readability for large Bitcoin amounts and satoshi values
  - Preference persists across app sessions
  - Enhanced visual clarity for decimal precision verification
- **Settings: Dev Debug Mode (Advanced)**: Developer-focused debugging features
  - Hidden developer debug section accessible via build number (7 clicks on Android)
  - Debug logging toggle for logcat visibility (Android only)
  - Session-only debug logging that resets on app restart
  - Visual progress indicator with badge and toast notifications
  - Enhanced UI with status indicators and card-based layout
  - Warning messages for sensitive information handling

### Changed
- **Typography System Refactoring**: Complete font system overhaul
  - Migrated from system fonts to custom Inter and JetBrains Mono fonts
  - New `theme/fonts.ts` module with font utilities and mappings
  - Font weight to font family mapping for proper font selection
  - Enhanced font style creation with theme integration
  - All components updated to use new font system
- **Component Font Updates**: Updated all components to use new font families
  - TransactionList, TransactionDetailsModal, TransactionListSkeleton with Inter fonts
  - WalletSkeleton, Header, CurrencySelector with updated typography
  - QRScanner components with monospace font for addresses
  - TransportModeSelector, CacheIndicator, and other UI components
  - Consistent font usage across all screens
- **Screen Refactoring**: Improved code organization and font integration
  - MobileNostrPairing, MobilesPairing screens with font updates
  - PSBTModal, PSBTScreen with enhanced typography
  - SendBitcoinModal, ReceiveModal, SignedPSBTModal with font improvements
  - WalletHome, WalletSettings, ShowcaseScreen with updated fonts
  - LoadingScreen with theme-aware font support
- **Asset Organization**: Better asset management and organization
  - New assets directory structure with organized icon assets
  - Font assets properly linked via manifest files
  - Improved asset loading and caching
- **Font Normalizations (iOS and Android)**: Enhanced cross-platform font consistency
  - Improved font rendering consistency across iOS and Android platforms
  - Better font weight mapping and family selection
  - Optimized font loading and caching
  - Enhanced monospace font rendering for technical content
- **Nostr Pairing UI Flow Simplification**: Streamlined device pairing experience
  - Simplified pairing flow with clearer step indicators
  - Reduced UI complexity and improved user guidance
  - Better error messaging and recovery paths
  - Enhanced visual feedback during pairing process
- **Enhanced Device Keyshare Modal Info Optimization**: Improved keyshare information display
  - Enhanced wallet information display with better organization
  - Clearer capabilities and feature indicators
  - Bold Web Extension connector information
  - Watch Wallet Export with output descriptor support
  - Better visual hierarchy and information architecture
- **Better Network Handling**: Improved network error management
  - Reduced annoying UI error alerts for network issues
  - Background API retry logic with exponential backoff
  - Better error recovery and user feedback
  - Graceful degradation when network is unavailable
  - Improved timeout handling and connection management
- **React Native Performance Optimization and Refactoring**: Enhanced app performance
  - Code refactoring for better maintainability
  - Performance optimizations across components and screens
  - Reduced re-renders and improved state management
  - Better memory management and resource cleanup
  - Optimized asset loading and caching
- **Nostr/TSS Performance and Stability Enhancements**: Improved reliability
  - Enhanced Nostr transport layer performance
  - Better TSS library stability and error handling
  - Improved session management and recovery
  - Optimized message processing and chunk handling
  - Enhanced panic recovery and error logging

### Fixed
- **Font Consistency Issues**: Fixed inconsistent font rendering across platforms
  - Proper font family mapping for iOS and Android
  - Fixed font weight issues with correct font file selection
  - Improved monospace font rendering for Bitcoin addresses
  - Better font fallback handling
- **Code Cleanup**: Removed unused code and contexts
  - Removed unused NetworkContext, UserContext, WalletContext files
  - Cleaned up unused components and utilities
  - Removed deprecated useQRScanner hook
  - Improved code organization and maintainability
- **Co-Signing Timeout Fix**: Fixed transaction co-signing timeout issues
  - Added validation to ensure all npubs are fully converted before enabling co-signing button
  - Prevents session ID mismatch between devices during pre-agreement phase
  - Button now properly disabled until all device npubs are loaded and converted from hex format
  - Fixes timeout issues when Android and iOS devices have different session IDs
- **Final Step UI Improvements**: Enhanced Final Step section UI and layout
  - Removed card container wrapper for cleaner layout
  - Moved "All devices ready" checkbox and "Start Key Generation" button to appropriate sections
  - Improved spacing and visual hierarchy in Final Step section
  - Better participant device information display
  - Updated typography for participant titles
- **Dev Debug Section UI/UX**: Enhanced developer tools interface
  - Improved visual design with card-based layout
  - Better status indicators and feedback
  - Enhanced button styling and interactions
  - Improved accessibility and user experience

### Technical Details
- **Font System**: New `theme/fonts.ts` module with comprehensive font utilities
  - Font family mappings for Inter and JetBrains Mono
  - Weight-to-family conversion for proper font selection
  - Font style creation utilities with theme integration
  - Platform-specific font handling
- **Font Assets**: Added font files for both iOS and Android
  - Inter-Regular.ttf, Inter-Medium.ttf, Inter-SemiBold.ttf
  - JetBrainsMono-Regular.ttf, JetBrainsMono-Medium.ttf, JetBrainsMono-Bold.ttf
  - Proper font linking via link-assets-manifest.json files
- **User Preference Screen**: New screen component for privacy configuration
  - API endpoint validation with timeout handling
  - URL normalization and validation logic
  - Integration with UserContext for API provider management
- **Asset Management**: 50+ new icon assets added
  - Icons organized in assets/assets/assets/ directory
  - Theme-aware icon variants for light and dark modes
- **Files Changed**: 144 files changed with 6,026 insertions and 3,817 deletions
- **Components Updated**: All major components updated for new font system
- **Screens Updated**: All screens updated with font improvements and privacy features
- **Build System**: Updated iOS Xcode project and Android build configuration for font assets
- **Dev Debug Implementation**: New developer tools section in WalletSettings
  - Build number click tracking with visual feedback
  - Session-based debug logging toggle
  - Enhanced UI components with status indicators
- **Performance Improvements**: Multiple optimization passes
  - Component refactoring for better performance
  - State management optimizations
  - Network handling improvements
- **Native Libraries**: Updated TSS framework binaries for iOS and Android

## [2.1.11] - 2026-01-12

### Changed
- **Transaction List Typography Improvements**: Enhanced font sizes and weights for better readability and visual hierarchy
  - Status text increased from 13px to 16px (lg) for improved readability
  - Fiat amount increased from 12px to 13px (base) for better accessibility
  - Address labels and transaction IDs standardized to 13px (base) for consistency
  - Improved typography hierarchy following mobile financial app best practices
  - Better visual balance between primary, secondary, and tertiary information
- **Dark Mode Color Theme**: Replaced yellow accent colors with Bitcoin orange (#F7931A) in dark mode
  - Transaction status badges now use Bitcoin orange instead of yellow in dark mode
  - All accent colors across screens and components updated to Bitcoin orange in dark mode
  - Maintains yellow accent in light mode for consistency
  - Updated components: TransactionDetailsModal, TransactionList, TransportModeSelector, CurrencySelector, CacheIndicator, Styles
  - Updated screens: WalletSettings, ShowcaseScreen, SendBitcoinModal, PSBTScreen, MobilesPairing, MobileNostrPairing
- **Header Visual Symmetry**: Improved header layout balance
  - Price button width now matches combined width of lock and settings buttons for visual symmetry
  - Better visual balance between left and right header elements
  - Enhanced header component consistency

### Fixed
- **Transaction Details Font Sizing**: Fixed inconsistent font sizes in transaction details modal
  - From/To address font sizes aligned with transaction ID font size (14px)
  - Address index labels standardized to 14px for consistency
  - Improved readability and visual consistency across transaction details

### Technical Details
- **Files Changed**: 14 files changed with 341 insertions and 219 deletions
- **Components Updated**: TransactionList, TransactionDetailsModal, Header, Styles, CacheIndicator, CurrencySelector, TransportModeSelector
- **Screens Updated**: WalletSettings, ShowcaseScreen, SendBitcoinModal, PSBTScreen, MobilesPairing, MobileNostrPairing
- **Version Update**: Version bumped to 2.1.11

## [2.1.10] - 2026-01-12

### Added
- **Comprehensive Panic Recovery in Nostr Transport**: Enhanced error handling and crash prevention throughout the Nostr transport layer
  - Panic recovery added to chunk assembler operations (`ChunkAssembler.Add`, `ChunkPayload`, `ParseChunkTag`)
  - Panic recovery in message pump operations (`MessagePump.Run`, `processEvent`, query goroutines)
  - Panic recovery in session coordinator (`SessionCoordinator.AwaitPeers`, `PublishReady`, `PublishComplete`)
  - Stack trace logging for all panic recoveries to aid debugging
  - Improved reliability and stability of Nostr-based device pairing and transaction signing
- **Theme-Aware Typography System**: Font system now uses theme constants for consistency
  - Font sizes now use `theme.fontSizes` (xl, lg, base) instead of hardcoded values
  - Font weights use `theme.fontWeights` (bold, semibold, normal) with proper type casting
  - Font families use `theme.fontFamilies` (regular, monospace) for better theming support
  - Enhanced typography consistency across all screens and components

### Changed
- **Nostr Transport Layer Refactoring**: Improved code organization and error handling
  - Enhanced chunk handling with better metadata parsing and validation
  - Improved message processing with better error recovery
  - Enhanced session management with better peer coordination
  - Improved client connection handling and relay communication
  - Better error messages and logging throughout the transport layer
- **Screen Component Refactoring**: Major refactoring across multiple screens for better code organization
  - `MobileNostrPairing.tsx`: Significant refactoring (1102 lines changed) with improved error handling and code formatting
  - `MobilesPairing.tsx`: Refactored with better code structure (474 lines changed)
  - `PSBTModal.tsx`: Enhanced with improved UI and error handling (217 lines changed)
  - `WalletSettings.tsx`: Updated with better organization (251 lines changed)
  - `ShowcaseScreen.tsx`: Improved layout and functionality (118 lines changed)
  - `WalletHome.tsx`: Refactored for better maintainability (168 lines changed)
  - `PSBTScreen.tsx`, `SendBitcoinModal.tsx`, `SignedPSBTModal.tsx`: Enhanced with improvements
- **Component Theme Integration**: Enhanced components with better theme support
  - `Header.tsx`: Updated with theme-aware typography (47 lines changed)
  - `TransactionList.tsx`: Improved theme integration (47 lines changed)
  - `QRScanner.tsx`: Enhanced with theme constants (18 lines changed)
  - `KeyshareModal.tsx`: Updated with improvements (14 lines changed)
  - `Styles.tsx`: Refactored for better organization (153 lines changed)
- **TSS Library Updates**: Updated native libraries with improvements
  - Updated TSS framework binaries for iOS (all architectures)
  - Updated TSS AAR library for Android
  - Enhanced Go library with improved error handling and panic recovery

### Fixed
- **Nostr Transport Stability**: Fixed potential crashes from unhandled panics in transport operations
  - All critical operations now have panic recovery with proper error handling
  - Better error messages for debugging transport issues
  - Improved reliability of chunk assembly and message processing
- **Code Formatting and Consistency**: Improved code formatting across multiple files
  - Better indentation and line breaks for improved readability
  - Consistent code style across screens and components
  - Removed unused code (LoadingScreen.tsx cleanup)

### Technical Details
- **Nostr Transport Layer**: Enhanced with comprehensive panic recovery
  - `chunker.go`: Added panic recovery to chunk operations
  - `pump.go`: Enhanced message pump with panic recovery in all goroutines
  - `session.go`: Added panic recovery to session operations
  - `client.go`, `messenger.go`, `relay.go`: Improved error handling
- **Version Update**: Android version code bumped to 43, version name to 2.1.10
- **Files Changed**: 39 files changed with 2,213 insertions and 1,152 deletions
- **Build System**: Updated iOS Xcode project and Android build configuration

## [2.1.9] - 2026-01-10

### Added
- **Modular Header Components**: New reusable header components for better code organization
  - `HeaderPriceButton`: Standalone BTC price display component with currency selector integration
  - `HeaderNetworkProvider`: Network and API provider information display component
  - Improved component modularity and reusability across the app
- **Extended Theme Color System**: Enhanced theme palette with comprehensive overlay colors
  - New color constants: `bitcoinOrange`, `warning`, `success`, and their variants
  - Glassmorphism overlay colors: `blackOverlay02-50`, `whiteOverlay08-30`, `primaryOverlay95`
  - Status color overlays: `receivedOverlay15/40`, `dangerOverlay15/40`
  - Skeleton loading colors: `skeletonGray`
  - Better support for layered UI effects and visual depth
- **Balance Header Controls**: New style properties for balance visibility and unit toggling
  - `balanceHeaderControls`, `balanceEyeIcon`, `balanceUnitToggleContainer` styles
  - Foundation for enhanced balance display controls

### Changed
- **Theme Color Consistency**: Replaced hardcoded color values with theme color constants
  - Modal backdrops now use `theme.colors.modalBackdrop` instead of hardcoded rgba values
  - Error boundary colors use `theme.colors.danger` and `theme.colors.white`
  - QR Scanner components use theme colors for text, progress bars, and backgrounds
  - Currency selector and legal modals use theme-aware backdrop colors
- **Dark Mode Detection**: Simplified dark mode detection logic
  - Changed from checking background color strings to simple `!== '#ffffff'` comparison
  - More reliable and performant dark mode detection
  - Consistent dark mode behavior across all header components
- **Header Component Styling**: Enhanced header button and container styling
  - Consistent use of `theme.colors.blackOverlay06` and `theme.colors.blackOverlay10` for light mode
  - Better border and background color consistency across header elements
  - Improved visual hierarchy with theme-aware styling
- **Glassmorphism Effects**: Enhanced glassmorphism with new overlay color system
  - Wallet header uses `primaryOverlay95` in light mode and `whiteOverlay15` in dark mode
  - Consistent border colors using `whiteOverlay30` for better contrast
  - More refined visual depth and layering effects

### Fixed
- **Color Consistency Issues**: Fixed hardcoded color values throughout components
  - Replaced `rgba(0, 0, 0, 0.5)` with `theme.colors.modalBackdrop` in modals
  - Replaced `#ff6b6b` with `theme.colors.danger` in error boundaries
  - Replaced `#FFFFFF` and rgba white values with `theme.colors.white` and opacity variants
  - Replaced `#F7931A` with `theme.colors.bitcoinOrange` in QR scanners
- **QR Scanner Theme Support**: Improved QR scanner color consistency
  - All text colors now use theme color constants with proper opacity
  - Progress bars use theme colors for better visual consistency
  - Better dark mode support across all QR scanner variants

### Technical Details
- **Component Refactoring**: Header component split into modular sub-components
  - `HeaderPriceButton`: 216 lines of new component code
  - `HeaderNetworkProvider`: 216 lines of new component code
  - Better separation of concerns and component reusability
- **Theme System**: Extended `Styles.tsx` with 30+ new color constants
  - New overlay color system for glassmorphism effects
  - Better type safety with TypeScript theme definitions
- **Version Update**: Android version code bumped to 42, version name to 2.1.9
- **Files Changed**: Multiple components updated for theme color consistency
  - `Header.tsx`, `Styles.tsx`, `ErrorBoundary.tsx`, `CurrencySelector.tsx`
  - `LegalModal.tsx`, `LegacyWalletModal.tsx`, `QRScanner.tsx`, `QRScanner.foss.tsx`

## [2.1.8] - 2026-01-07

### Added
- **Dark Mode Support**: Complete dark mode implementation with system theme detection
  - New theme system with light and dark themes (`theme/themes.ts`)
  - Theme context provider with OS-based, light, and dark mode options (`theme/context.tsx`)
  - Automatic system theme detection and persistence of user preference
  - Dark mode optimized color palette with improved contrast and readability
  - Support for theme mode switching in wallet settings
- **Wallet Home UI Revamp**: Redesigned wallet home screen with enhanced visual hierarchy
  - Improved balance container styling with dark mode support
  - Enhanced glassmorphism effects for better visual depth
  - Updated wallet header with better contrast and visibility
  - Refined action button styling and positioning
- **Enhanced Header Component**: New header system with integrated features
  - BTC price display in header with currency selector integration
  - Custom header components with configurable height
  - Improved header button styling with dark mode support
  - Better visual integration of price and currency information
- **iOS Framework dSYM Generation**: Automated dSYM generation for crash reporting
  - New script (`ios/scripts/generate_framework_dsyms.sh`) for generating dSYM files
  - Automatic dSYM generation for Tss.framework and hermesvm.framework
  - Integrated into Xcode build process for release builds
  - Improved crash symbolication support for embedded frameworks
- **Dark Mode Assets**: New inverted icon assets for dark mode compatibility
  - `bold-icon-inverted.png` for dark mode header display
  - `icon-inverted.png` for dark mode app icon variants

### Changed
- **Theme System Refactoring**: Complete theme architecture overhaul
  - Migrated from single `theme.js` to modular theme system (`theme/` directory)
  - Separated theme types, definitions, context, and utilities
  - Improved type safety with TypeScript theme definitions
  - Better theme mode management with OS default support
- **UI Components Dark Mode Support**: All major components updated for dark mode
  - `TransactionList` and `TransactionListSkeleton` with dark mode styling
  - `TransactionDetailsModal` with improved dark mode contrast
  - `TransportModeSelector` with theme-aware styling
  - `WalletSkeleton` with dark mode loading states
  - `QRScanner` components with dark mode support
  - `CurrencySelector` with theme-aware UI
  - `LegalModal` and `LegacyWalletModal` with dark mode styling
- **Wallet Settings Theme Integration**: Theme selector in wallet settings
  - New theme mode selector (OS Default, Light, Dark)
  - Theme preference persistence across app sessions
  - Legacy theme migration support
- **Docker Build Optimizations**: Improved Docker build process
  - Fixed working directory context in Dockerfile
  - Better path handling for Go module downloads
  - Improved build reliability and consistency

### Fixed
- **Loading Screen Theme Support**: Fixed loading screen background for dark mode
- **Error Boundary Theme Integration**: Updated error boundary with theme support
- **Cache Indicator Dark Mode**: Improved cache indicator visibility in dark mode
- **Showcase Screen Theme Support**: Updated showcase screen with dark mode styling
- **PSBT Screen Theme Integration**: Enhanced PSBT screen with theme-aware components
- **Receive Modal Dark Mode**: Improved receive modal styling for dark mode
- **Send Bitcoin Modal Theme Support**: Enhanced send modal with dark mode styling

### Technical Details
- **Theme Architecture**: New `theme/` directory structure
  - `types.ts`: TypeScript type definitions for themes
  - `themes.ts`: Light and dark theme definitions
  - `context.tsx`: React context for theme management
  - `utils.ts`: Theme utility functions
  - `index.ts`: Theme module exports
- **Component Updates**: 39 files changed with 2,967 insertions and 1,522 deletions
- **Build System**: iOS Xcode project updated with dSYM generation build phase
- **Asset Management**: New inverted icon assets for dark mode compatibility

## [2.1.7] - 2026-01-05

### Added
- **Docker Build System**: Complete Docker-based build infrastructure for Android APK compilation with cross-platform support
- **Enhanced QR Code for Send Bitcoin**: QR codes now include address type, derivation path, and network to prevent session timeouts between devices
- **From Address Display**: Transaction details now show the source (from) address in pairing screens
- **Watch-Only Wallet Export**: Streamlined to output descriptors only (removed xpub/tpub export)
- **Multiple Address Display in Transactions**: Transaction details now show all recipient addresses for sent transactions and all sender addresses for received transactions
  - Sent transactions with multiple outputs (e.g., PSBT transactions) display all recipient addresses with individual amounts
  - Received transactions with multiple inputs display all sender addresses with the received output amount
  - Each address shows its BTC amount and fiat equivalent
  - Transaction list shows count indicator for multiple recipients: "To: address... (+2 more)"

### Changed
- **Docker Build System**: Moved Docker scripts to organized `docker/scripts/` directory
- **Android Build Configuration**: Enhanced build system with Docker-specific Gradle settings and improved ProGuard rules

### Fixed
- **Nostr Transport Panic Recovery**: Enhanced panic recovery in co-signing operations with better error handling
- **Legacy Wallet Migration Modal**: New modal appears for users with legacy wallets, advising migration to new wallet setup
- **Network Reset on Wallet Import**: Network always resets to mainnet when importing a keyshare to ensure clean state
- **Address Flickering Issue**: Fixed address changing/flickering after lock/unlock by making UserContext the single source of truth
- **Session Timeout Fix for QR Code Scanning**: Fixed session timeouts when scanning send Bitcoin QR codes from second device
- **TransactionList Loading State**: Fixed infinite "Loading..." state and network errors when restoring wallet for the first time

## [2.1.6] - 2025-12-31

### Added
- **Balance Card in Send Modal**: New prominent balance card displayed above amount input in Send Bitcoin modal
  - Shows available balance in BTC and fiat currency
  - Integrated "Max" button for quick balance selection
  - Clean, professional UI with card styling
- **Smart Balance Check for Send Button**: Automatic balance refresh when clicking Send with zero balance
  - Prevents modal from opening prematurely when balance hasn't loaded
  - Shows loading spinner on Send button during balance check
  - Automatically opens modal if balance is found, or shows alert if truly zero
  - Prevents multiple rapid clicks with button disable state
  - 5-second timeout with graceful error handling

### Fixed
- **Co-signing Go Panic Recovery**: Fixed potential panic crashes in Nostr transport layer during co-signing
  - Added panic recovery with stack trace logging in `Client.Publish` goroutine
  - Improved nil pointer safety when extracting relay URLs
  - Better error messages for debugging relay connection issues
  - Enhanced resiliency for co-signing message delivery across multiple relays
- **Send Button Balance Race Condition**: Fixed issue where Send button would show "Insufficient Balance" alert even when balance was still loading
  - Eliminates flickering and need to click Send button multiple times
  - Better UX with immediate feedback during balance check

### Changed
- **Send Modal UI Enhancement**: Improved balance visibility and Max button placement
  - Balance card replaces inline "Max" text link
  - More prominent balance display with better visual hierarchy
  - Updated QR scanner icon to use scan-icon.png for consistency

### Technical Details
- **WalletHome.tsx**: Added `checkBalanceForSend()` function for dedicated balance fetching
- **SendBitcoinModal.tsx**: New balance card component with integrated Max button
- **client.go**: Enhanced panic recovery and error handling in Nostr publish operations
- **Error Handling**: Improved timeout and error recovery for balance checks

## [2.1.4] - 2025-12-30

### Added
- **Resilient Nostr relay connections**: BTC sends now work reliably even if some Nostr relays are down
  - Automatically connects to multiple relays in parallel
  - Continues working if relays fail during the signing process
  - Faster connection establishment and better error recovery

### Changed
- **Faster pre-agreement timeout**: Reduced from 2 minutes to 16 seconds for quicker failure detection

### Fixed
- **Android navigation bar overlap**: Fixed bottom navigation bar overlapping system navigation on Android devices (e.g., Samsung)
- **Message delivery reliability**: Improved handling of messages sent just before subscription starts

## [2.1.3] - 2025-12-20

### Added
- **Hide/show balance user preference**: Tap balance to toggle visibility, preference persists across app sessions
- **Unified QR Scanner component** (`components/QRScanner.tsx` and `components/QRScanner.foss.tsx`):
  - Platform-specific implementations: iOS uses `react-native-vision-camera`, Android uses `rn-barcode-zxing-scan`
  - Support for both single and continuous scanning modes
  - Progress indicator for animated QR codes
  - Customizable titles, subtitles, and close button text
- **New `useQRScanner` hook** for reusable QR scanning logic
- **Enhanced pubkey matching logic** in `BBMTLib/tss/psbt.go`:
  - Better validation of input ownership before signing
  - Improved logging for debugging signature issues
  - Skips signing inputs that don't belong to the wallet (prevents errors)
  - More reliable pubkey derivation verification
- **PSBT sign filter**: Automatically filters and only signs inputs that belong to the wallet, preventing errors from unrelated inputs
- **QR Scan shortcut for Send (Second Device)**: Added QR code option in transport mode selector to share transaction details (address, amount, fee) from one phone to another for quick entry

### Changed
- **Wallet mode terminology**: Updated from "basic/flexi" to "duo/trio" for clearer wallet type indication (2/2 vs 2/3 multisig)
- **Keyshare backup naming**: Keyshare backup files now use xpub-based naming with index (e.g., `a6tr2-1.ks`, `a6tr2-2.ks`, `a6tr2-3.ks`) for better organization and identification
- **Default address type**: New wallets default to SegWit Native (BIP84) instead of Legacy addresses for better efficiency and lower fees
- **Refactored screens** to use new QR scanner:
  - `MobileNostrPairing.tsx` - Simplified QR scanning integration
  - `SendBitcoinModal.tsx` - Improved QR code scanning UX
  - `PSBTModal.tsx` - Enhanced QR code handling
  - `WalletHome.tsx` - Updated QR scanning flow
- **Code cleanup**: Removed large FOSS variant files (reduced codebase by ~8,500 lines):
  - `screens/MobileNostrPairing.foss.tsx` (6,032 lines removed)
  - `screens/PSBTModal.foss.tsx` (1,661 lines removed)
  - `screens/SendBitcoinModal.foss.tsx` (782 lines removed)

### Fixed
- **Wallet Context & Address Handling**: Improved address type handling with legacy wallet detection
- **Derive path management**: Better derive path management for different network types
- **Address type caching**: Enhanced address type caching and retrieval
- **Build & Dependencies**: Updated Android build configuration and TSS library binaries (iOS and Android)
- **Release script**: Improved release script (`android/release.sh`)

### Technical Details
- **Components**: Updated `KeyshareModal.tsx`, `TransportModeSelector.tsx`, and `Styles.tsx`
- **Screens**: Improvements to `WalletSettings.tsx`, `ShowcaseScreen.tsx`, and `PSBTScreen.tsx`
- **Utilities**: New utility functions in `utils.js` (53 lines added) with improved error handling and logging
- **Native Libraries**: Updated TSS framework binaries for iOS (all architectures) and TSS AAR library for Android
- **Native headers**: Updated native headers and Info.plist files
- **Statistics**: 32 files changed, 1,570 insertions, 9,089 deletions (net reduction of ~7,500 lines)

---

## [2.1.2] - 2025-12-19

### Added
- **`bold-spend` cross-platform binary**: New standalone binary for spending Bitcoin from keyshares
  - Works on Windows, Linux, and macOS (AMD64 and ARM64)
  - Self-contained - spawns itself as separate processes (no external dependencies)
  - Supports all address types (P2PKH, P2WPKH, P2SH-P2WPKH, P2TR)
  - Preview mode for fee estimation without sending transactions
  - Support for encrypted keyshares with separate passphrases per keyshare
  - Direct file path support (works with mobile app backup files)
- **Enhanced `spend-bitcoin.sh` script**:
  - Named arguments (flags) for better clarity and user experience
  - `--passphrase1` and `--passphrase2` for individual keyshare decryption
  - `--keyshare1` and `--keyshare2` flags to override default file paths
  - `--preview` flag for fee estimation without executing transactions
  - Improved error messages listing missing required arguments
  - Default keyshare files: `peer1.ks` and `peer2.ks`
- **Comprehensive Recovery Documentation**:
  - Updated `RECOVER.md` with mobile app backup file naming conventions
  - Examples for using `.share` files directly from mobile app backups
  - Platform-specific instructions for Windows, Linux, and macOS
  - Complete workflow examples for both `bold-spend` binary and `spend-bitcoin.sh` script

### Changed
- **PSBT Screen Section Titles**: Updated to "Bold Cosign | PSBT Signer" for clarity
- **Import Button Text**: "Upload PSBT File" → "Load PSBT File" for better clarity
- **Expand Icon Rotation**: Fixed to rotate 90° clockwise (was 180°) for both collapsible sections in PSBT screen and settings
- **Embedded PSBT Modal**: Removed redundant borders when used inside collapsible sections

### Fixed
- **PSBTModal.foss.tsx Alignment**: Fully aligned styles and UI with PSBTModal.tsx
  - Network badge styling (fontSize: 10, fontWeight: 700, letterSpacing: 0.5)
  - Cancel button disabled state (opacity: 0.5, added text disabled style)
  - Middle button container positioning (moved inside action buttons container)
- **Double Borders**: Removed borders from embedded PSBT modal to prevent double borders in collapsible sections
- **Collapsible Section Expand Icons**: Fixed rotation animation in both PSBTScreen and WalletSettings

### Technical Details
- **New binary**: `BBMTLib/tss/cmd/bold-spend/main.go` - Cross-platform Go binary
- **Build script**: `BBMTLib/build-bold-spend.sh` - Automated cross-compilation for all platforms
- **Documentation**: Enhanced `RECOVER.md` with mobile app backup file format examples and platform-specific guidance
- **PSBT Screen**: Added collapsible Sign PSBT section with smart default states
  - Added `psbt_mode_first_visit` flag in EncryptedStorage for state tracking
  - Added `psbtRotationAnim` animation for Sign PSBT section
  - First visit after PSBT mode toggle: Both sections closed
  - Subsequent visits: Bold Connect closed, Sign PSBT open by default
- **Modal Alignment**: Aligned all style properties between PSBTModal.tsx and PSBTModal.foss.tsx

---

## [2.1.1] - 2025-12-17

### Added
- **Multi-address type output descriptors**: Support for generating output descriptors for all three Bitcoin address types (Legacy, SegWit Native, SegWit Compatible)
- **PSBT Screen enhancements**:
  - New dedicated PSBT screen with collapsible "Bold Connect" section
  - Display of all three output descriptor types with individual copy/share/QR buttons
  - Improved UI/UX with consistent styling, shadows, and borders
  - Transport mode selector integration for PSBT signing
- **Keyshare Modal improvements**:
  - Display of wallet creation timestamp (`created_at`) in keyshare details
  - List of all output descriptors (Legacy, SegWit Native, SegWit Compatible) in Wallet Home modal
- **Utility function**: `generateAllOutputDescriptors()` in `utils.js` for centralized descriptor generation logic

### Changed
- **Backward compatibility for old wallets**:
  - Old wallets (created_at <= 1765894825732) continue using BIP44 paths for all address types
  - Old wallets show all three descriptor formats (pkh, wpkh, sh(wpkh)) but all use BIP44 derivation path
  - New wallets use optimized BIP84/BIP49 paths for SegWit address types
- **Derivation path logic**: Updated `getDerivePathForNetwork()` to support address types with legacy wallet detection
- **Output descriptor generation**: Go function `GetOutputDescriptor()` now accepts `addressType` parameter
- **Native bindings**: Updated iOS (Swift/Objective-C) and Android (Kotlin) bindings to support address type parameter

### Fixed
- ESLint warnings for unused variables
- JSX syntax errors in PSBTModal
- Collapsible section animation issues in PSBTScreen

### Technical Details
- **Go changes**: `BBMTLib/tss/common.go` - Added addressType parameter to `GetOutputDescriptor()`
- **Native modules**: Updated iOS and Android native module bindings
- **UI components**: Enhanced PSBTScreen, KeyshareModal, and WalletHome with multi-descriptor support
- **Migration strategy**: Timestamp-based detection (1765894825732) to distinguish old vs new wallets

---

## [2.0.2] - 2025-12-10

### 🔓 F-Droid Compatibility
- **FOSS Version for MobileNostrPairing**: Added `MobileNostrPairing.foss.tsx` for F-Droid builds
- **Removed react-native-vision-camera Dependency**: Replaced iOS camera with `BarcodeZxingScan` for both iOS and Android platforms
- **F-Droid Build Support**: MobileNostrPairing now passes F-Droid open source restrictions, similar to SendBitcoinModal

### 🎨 UI Improvements
- **Loading Screen Background Fix**: Added proper background color to safe area container for consistent theming

### 📱 App Icons
- **Android Launcher Icons**: Updated and optimized Android app launcher icons across all density variants
- **Icon Optimization**: Reduced file sizes while maintaining visual quality

### 🔧 CI/CD Improvements
- **Docker Caching for Nostr Relay**: Added Docker image caching for nostr-rs-relay in GitHub Actions to speed up test runs
- **Improved Test Pipeline**: Updated GitHub Actions workflow to require local Docker-based Nostr relay for testing
- **Test Script Enhancements**: Enhanced test-all.sh with better error messages and local relay requirements
- **Test Optimization**: Removed redundant tests that are already covered by the local relay

### Technical
- Created FOSS-compatible version of MobileNostrPairing screen
- Unified QR scanning implementation using BarcodeZxingScan across all platforms
- Maintained full feature parity with standard version
- Version code bumped to 32 (Android) and build 32 (iOS)

---

## [2.0.1] - 2025-12-08

### 🐛 Bug Fixes
- **Fix Double Promise Callback Crash**: Prevented SIGABRT crash caused by double promise resolution in native modules

### 🔄 Transaction Broadcast Reliability
- **PostTx Retry Logic**: Transaction broadcasting now automatically retries up to 4 times with exponential backoff (1s, 2s, 3s delays) if the initial broadcast fails

### 🎨 Nostr Pairing UI Enhancements
- **Redesigned Header Layout**: Help button moved to the left, title centered, abort/cancel button aligned to the right
- **Consistent Button Styling**: Cancel/Abort buttons now use pill-shaped outlined style matching local pairing screen
- **Icon-Based Help Modal**: Replaced emoji icons with consistent app asset icons
- **Improved Text Labels**: "Your Device" → "This Device", shortened step labels
- **Compact Copy/QR Buttons**: Icon-only buttons for copy and QR actions
- **Relay Config Repositioned**: Advanced Nostr relay settings moved for better flow
- **Reduced Padding**: Tighter spacing for a more compact layout

### Technical
- Refactored `PostTx` with retry logic and exponential backoff
- Added new button styles for consistency across screens
- Updated header alignment styles

---

## [2.0.0] - 2025-12-04

### 🚀 Major Features

#### 🌐 Nostr Integration - Decentralized Device Pairing
Bold Wallet now supports **Nostr** for device pairing and transaction signing. Connect devices through decentralized Nostr relays - no local network required. Works from anywhere in the world.

**Key Benefits:**
- Connect devices from anywhere, not just on the same WiFi network
- Uses decentralized Nostr relays for communication
- Enhanced security with NIP-44 encryption
- Flexible transport mode selection (Local WiFi/Hotspot or Nostr)

#### 🔐 Enhanced Security with NIP-44 Encryption
All Nostr communications use **NIP-44 encryption** for maximum security.

#### 🎨 Android Icon Changer
Android users can now customize their app icon from wallet settings.

#### 📱 Improved Transaction Details
- Better address display and linking
- Improved amount formatting
- Clearer transaction status indicators
- Direct links to blockchain explorers

#### 🔄 Transport Mode Selector
New interface to choose between:
- **Local WiFi/Hotspot**: Fast and reliable for nearby devices
- **Nostr**: Connect through decentralized relays from anywhere

### 🛡️ Enhanced Resiliency & Error Handling
- Improved session management and recovery
- Better error handling for network issues
- Go panic recovery coverage
- Unique pre-send session agreements
- Resilient relay connection with background retries

### ⚙️ Settings Improvements
- Nostr relay configuration
- Dynamic relay fetching from GitHub
- Better backup setup with filename handling
- Improved keyshare information display

### Technical
- Complete Nostr transport layer implementation
- `MobileNostrPairing.tsx` screen (5,500+ lines)
- NIP-44 encryption integration
- Rumor/wrap/seal message pattern

---

## [1.5.4] - 2025-11-19

### Improvements
- Performance optimizations
- Bug fixes and stability improvements

---

## [1.3.2] - 2025-08-01

### Store Updates
- App store metadata updates
- Compliance improvements

---

## [1.3.0] - 2025-07-10

### UI & Lock Optimizations
- User interface improvements
- Lock screen optimizations
- Performance enhancements

---

## [1.2.0] - 2025-06-25

### Terms & Privacy
- Added Terms and Conditions
- Added Privacy Policy
- Settings improvements

---

## [1.1.0] - 2025-06-12

### SegWit Support
- Support for SegWit Native addresses
- Support for SegWit Compatible addresses
- Wallet cache checks

---

## [1.0] - 2025-05-09

### Initial Release
- Multi-signature Bitcoin wallet
- TSS (Threshold Signature Scheme) support
- Duo and Trio wallet modes
- Local WiFi/Hotspot device pairing
- Transaction signing and broadcasting
- QR code scanning for addresses
- Blockchain explorer integration

---

**Repository**: [BoldBitcoinWallet/BoldWallet](https://github.com/BoldBitcoinWallet/BoldWallet)