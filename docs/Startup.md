# RC5.1 startup investigation · 28 December 2026

The archived Windows RC5 HTML matched the original 207,868-byte release exactly. The extracted desktop HTML measured 243,811 bytes. Both declared the original CSP digest. The extracted module had 95,336 characters instead of 69,123, with indentation and quoting changes and no carriage returns. Its digest differed. The observed evidence establishes rewriting after packaging. It does not identify the editor or person responsible.

A separately reformatted RC5 reproduced an empty application and CSP rejection in Google Chrome for Testing 159.0.8154.112 and Chromium 158.0.8127.0 on Linux. The original empty app container had no content when JavaScript was enabled but blocked.

## Fix

Normalize source text to UTF-8 without a leading BOM and with LF line endings, sort font files and hash the final executable bytes once. The single-file release carries an opaque base64 module URL with that digest in its integrity attribute. CSP allows only the corresponding script hash. No script permission for arbitrary data URLs, inline scripts or eval is needed. The browser checks the actual bytes. HTML reformatting does not pretty-print a URL as JavaScript. The static recovery text is replaced by the first application render. As before, the separate connected build also permits its same-origin account script and configured API origin.

## Verification

- Exact release SHA-256, 234,089 bytes on the release build machine
  `91d6a60bff2c06a74980164464ebfc94b44db083bdf146cc0446572801304d81`
- Both Linux browser runs passed direct file and loopback root launch, redesign, Lab, Guide, UTF-8 BOM/CRLF transformation, Prettier 3.10.3 reformatting and rejection of a deliberately changed module. The recovery panel remained visible under rejection. An isolated source checkout converted to BOM/CRLF rebuilt identical bytes on the same Node runtime.
- Google Chrome for Testing headless shell passed 25 desktop, 29 tablet and 29 mobile states, 30 downloads and the selected axe checks. This does not establish full accessibility conformance.
- 209 Node checks passed. Local PostgreSQL and mocked connected browser checks passed. No live AWS verification is implied.
- Windows file comparison was read-only. Native Windows Chrome and Edge were not verified. The Linux desktop browser packages could not initialize a process singleton socket under workspace restrictions. Use the included native smoke check when available.

With Playwright installed and the dev server running, set CHROME, EDGE or CHROMIUM to the appropriate executable path and run `node tests/startup.cjs EveryDoor-RC5.1.html`. FORMATTED and BROKEN optionally point to a formatted release and a reformatted original RC5 respectively. The test expects the server to serve the same bytes, so test a fresh build against its own file when using a different Node version. For the full walkthrough use `node tests/review.cjs EveryDoor-RC5.1.html` with ED_BROWSER and axe-core.
