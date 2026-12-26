# Deploying CodeMath

A generic guide for a Linux host that runs Python 3.10+ apps through WSGI, such as Apache with Phusion Passenger.
Replace every `<placeholder>` with your own value, and keep the real values out of this repository.

## 1. Set it up

1. **Get the code** and create a Python app that points at it. The startup file is `passenger_wsgi.py` and the callable is `application`.
2. **Install the requirements** in the app's environment: `pip install -r requirements.txt`.
3. **Create a pepper**, the secret key mixed into every PIN hash. Keep it outside the web root and the project folder, readable only by the app's user:
   ```sh
   (umask 077; python3 -c "import secrets; print(secrets.token_hex(32))" > <pepper file>)
   ```
4. **Set the environment variables:**

   | Variable | Value |
   |---|---|
   | `CODEMATH_ENV` | `production`: secure cookies, and the app won't start without a pepper |
   | `CODEMATH_PEPPER_FILE` | the path of the pepper file |
   | `CODEMATH_DB` | the path of the accounts database (SQLite), also outside the project folder |
   | `CODEMATH_IP_HEADER` | only behind Cloudflare: `CF-Connecting-IP`. It's used only on connections from Cloudflare's addresses. Otherwise leave it unset |

5. **Use HTTPS.** Sign-in cookies need it. Then restart the app.

## 2. Look after it

- **Reset a forgotten PIN**, with the same environment variables set: `flask --app passenger_wsgi accounts reset-pin <username>`
- **Back up the database and the pepper, in separate places.** Without the pepper no PIN works, and each one has to be reset.
- **After an update**, install the requirements if they changed, then restart the app.

## 3. Local development

`python run.py` needs no setup. The first run creates a pepper and a database in `instance/`, which is git-ignored.
