# Deploying CodeMath

This guide covers the slowbrew host (Apache with Phusion Passenger) with Cloudflare in front for post-quantum TLS.
The reasons for this setup are decisions 10–20 in [DECISIONS.md](../DECISIONS.md).

```
browser ──TLS 1.3, X25519MLKEM768 (post-quantum hybrid)──▶ Cloudflare ──TLS──▶ Apache + Passenger ──▶ Flask
```

## 1. On the host

1. **Check Python.** It needs Python 3.10 or later. In the control panel, open **Setup Python App**, or run `python3 --version` over SSH.
2. **Create the app.**
   - Point it at the project folder. The entry point is `passenger_wsgi.py`, and the callable is `application`.
   - Install the requirements: `pip install -r requirements.txt`. `pytest` is listed there but only the tests use it.
3. **Create the secret folders** outside the web root, so Apache can never serve them:
   ```sh
   mkdir -p ~/codemath-secrets ~/codemath-data && chmod 700 ~/codemath-secrets ~/codemath-data
   python3 -c "import secrets; print(secrets.token_hex(32))" > ~/codemath-secrets/pepper
   chmod 600 ~/codemath-secrets/pepper
   ```
4. **Set the environment variables** in the app's settings:

   | Variable | Value | Why |
   |---|---|---|
   | `CODEMATH_ENV` | `production` | Secure `__Host-` cookie. The app refuses to start without a pepper. |
   | `CODEMATH_PEPPER_FILE` | `/home/<you>/codemath-secrets/pepper` | The secret key mixed into every PIN hash. Alternatively, put the 64 hex characters straight into `CODEMATH_PEPPER`. |
   | `CODEMATH_DB` | `/home/<you>/codemath-data/accounts.db` | The accounts and progress database (SQLite). |
   | `CODEMATH_IP_HEADER` | `CF-Connecting-IP` | Behind Cloudflare, every request seems to come from Cloudflare. This header carries the visitor's real IP address, which the per-IP rate limits need. |

5. **Restart the app.** Then visit `/`, and check that **Join the class** works.

**About `CODEMATH_IP_HEADER`.** Anyone who reaches the host directly, bypassing Cloudflare, can fake this header. The app therefore uses it only when the connection comes from one of [Cloudflare's addresses](https://www.cloudflare.com/ips/), listed as `CLOUDFLARE` in `app/auth.py`. Any other connection is limited by its own address. Check that list against Cloudflare's now and then: visitors through a missing range would share one limit.

## 2. Cloudflare (post-quantum TLS)

1. **Add the domain to Cloudflare** (the free plan is enough). Follow its steps to switch the domain's nameservers.
   - `codemath.vicioustech.com` is a subdomain, so the whole `vicioustech.com` zone moves to Cloudflare. slowbrew then sits behind Cloudflare too.
   - Cloudflare copies the existing DNS records during setup. Check they match before switching.
2. **Add the record.** Create a `CNAME` or `A` record for `codemath` that points at the host. Set it to **Proxied** (the orange cloud).
3. **Set the TLS options.**
   - SSL/TLS → Overview → **Full (strict)**. The host already has a valid certificate.
   - Edge Certificates → **Always Use HTTPS** on, and **Minimum TLS version 1.2**.
4. **Leave caching at its defaults.** Do not add a "Cache Everything" rule. Signed-in pages send `Cache-Control: private, no-store`, and the API sends `no-store`.

5. **Close the direct route to the host.** Its address was public before the move, and the domain's mail record can still reveal it, so assume people know it. Someone who connects straight to it skips Cloudflare's TLS and protections. Ask the host whether Apache can accept only Cloudflare's addresses for this site, or require Cloudflare's client certificate (Authenticated Origin Pulls).
   To check, connect to the host's own address: `curl -I --resolve codemath.vicioustech.com:443:<host IP> https://codemath.vicioustech.com/`. A refusal (403 or a TLS error) means the route is closed; `200` means it's open.

**Checking post-quantum key exchange.** Cloudflare offers the hybrid X25519MLKEM768 key exchange by default, and current Chrome, Edge and Firefox use it. To confirm it:
- **Chrome:** open DevTools → **Privacy and security** (or **Security**). The connection should list **X25519MLKEM768**.
- **Command line:** with OpenSSL 3.5 or later, run
  `openssl s_client -connect codemath.vicioustech.com:443 -groups X25519MLKEM768 </dev/null 2>&1 | grep -i "group\|Temp Key"`.
  OpenSSL 3.2, which this machine has, is too old for this check.

**The Cloudflare-to-host leg.** This connection uses whatever TLS the host's Apache offers, and is classical (not post-quantum) unless the host's OpenSSL is 3.5 or later with ML-KEM turned on. Ask the host. This is an open item in DECISIONS.md.

## 3. What is quantum-safe, and why

| Part | Mechanism | Against a quantum computer |
|---|---|---|
| Browser to Cloudflare | TLS 1.3 with X25519MLKEM768 | ML-KEM (FIPS 203) resists Shor's algorithm, so recorded traffic can't be decrypted later |
| PIN storage | scrypt(HMAC-SHA256(pepper, PIN), salt) | Hash-based. Grover's algorithm at best halves a 256-bit key's strength, leaving 128 bits |
| Session token | 256 random bits, stored as SHA-256 | Symmetric and hash-based only: no RSA, ECDSA or JWT signatures |

**The weak point is the PIN itself.** A PIN has only 10⁷ possible values, quantum computer or not. It's protected by:
- **Rate limits.** 5 wrong PINs locks the account for 15 minutes, which allows about 480 guesses a day; guessing a PIN would take decades on average. There's also a cap of 30 login attempts per IP per hour.
- **The pepper.** A stolen database is useless without the pepper. Keep the pepper and the database in separate places, and back them up separately.

## 4. Running it

- **Reset a forgotten PIN.** Over SSH, from the project folder, with the same environment variables set:
  ```sh
  flask --app passenger_wsgi accounts reset-pin <username>
  ```
  This prints a new PIN and signs out the user's devices. Send it to them by a channel you trust.
- **List accounts:** `flask --app passenger_wsgi accounts list`
- **Backups.** Copy `accounts.db` regularly; with WAL mode, `sqlite3 accounts.db ".backup backup.db"` is the safe way. Keep a copy of the pepper somewhere *else*.
  - **If the database is lost,** the progress in it is gone.
  - **If the pepper is lost,** no PIN will work, but the progress is still there. Set a new pepper, then reset each user's PIN.
- **Never change the pepper without that reset.** Changing it invalidates every PIN.

## 5. Publishing updates

`git push` sends `main` to both GitHub and the host, and the host then restarts the app. **A push goes live straight away**, so run the tests first.

- **On this computer,** `origin` has two push addresses: `git remote set-url --add --push origin <address>`, once for GitHub and once for `<host>:codemath`.
- **On the host,** in the project folder, `git config receive.denyCurrentBranch updateInstead` makes a push update the files. It refuses if tracked files were edited there. `.git/hooks/post-receive` installs the requirements if they changed, then touches `tmp/restart.txt`, which restarts Passenger.
- **To undo a release,** run `git revert <commit>` and push again.

## 6. Local development

`python run.py` needs no setup. The first time it runs, it creates `instance/pepper` and `instance/accounts.db`, and both are git-ignored. Cookies are not `Secure` locally, so sign-in works over plain `http://127.0.0.1:5000`.
