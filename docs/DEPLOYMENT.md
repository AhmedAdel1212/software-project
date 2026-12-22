# Deployment Guide (Azure for Students)

**Live site:** https://travelgo-gqhuhwf2hsdgh5fp.belgiumcentral-01.azurewebsites.net

TravelGo runs on **Microsoft Azure**, using **Azure for Students** from the GitHub Student Developer Pack (free credit, no credit card).
It needs two things online: a **Node.js web app** and a **MySQL database**.

| Part | Azure service | Settings we used |
|---|---|---|
| Website | App Service (Web App) `travelgo` | Linux, **Node 24 LTS**, **Free F1** plan, region **Belgium Central** |
| Database | Azure Database for MySQL – Flexible Server `travelgo` | MySQL **8.0**, **Burstable B1ms**, 20 GiB, region **Belgium Central** |
| Deployment | GitHub Actions (`.github/workflows/ci.yml`) | Tests first, then deploy on every push to `main` |

Both live in the resource group `travelgo-rg`.

## How a change reaches the live site

```
push / pull request ──► job "Unit and API tests"  (MySQL container, npm test)
                                 │ passed, and the push is on main
                                 ▼
                        job "Deploy to Azure"  ──►  Azure App Service
```

1. Every push and pull request runs the **test** job.
2. Only a **push to `main`** whose tests passed runs the **deploy** job. It installs the production packages and
   deploys the app with `azure/webapps-deploy`.
3. The deploy job logs in with the GitHub repository secret **`AZURE_WEBAPP_PUBLISH_PROFILE`**.
   No key, token or password is stored in the code.

---

## Setting it up again from scratch

### 1. Activate the student offer
1. Open https://education.github.com/pack and sign in with GitHub.
2. Find **Microsoft Azure** and activate **Azure for Students** with your university e-mail.

> Azure for Students only allows a few regions (see **Policy → Assignments → Allowed resource deployment regions**).
> East US and Germany West Central were refused for us; **Belgium Central** worked for both services.

### 2. Create the MySQL database
1. **Create a resource → Azure Database for MySQL – Flexible Server**.
2. Workload **Dev/Test**, compute **Burstable B1ms**, storage **20 GiB**, high availability **Disabled**, MySQL **8.0**.
   Check that the cost box shows *"Free up to 750 hours"* before creating it.
3. Authentication: **MySQL authentication only**. Choose an admin user and a strong password (keep them private).
4. **Networking:** public access, tick **Allow public access from any Azure service within Azure to this server**,
   and add your own IP address. Never add the rule `0.0.0.0 – 255.255.255.255`.
5. Load the tables, in this order: `database/schema.sql`, `database/seed.sql`, `database/new_hotels.sql`,
   `database/real_photos.sql` (MySQL Workbench or the `mysql` command line, with `USE travelgo;` before the last three).

### 3. Create the web app
1. **Create a resource → Web App**: Publish **Code**, runtime **Node 24 LTS**, **Linux**, the same region as the database,
   pricing plan **Free F1**. On the Deployment tab, set **Basic authentication** to **Enable**.
2. **Settings → Environment variables → App settings** (these replace the `.env` file online):

| Name | Value |
|---|---|
| `DB_HOST` | `<server>.mysql.database.azure.com` |
| `DB_USER` | the MySQL admin user |
| `DB_PASSWORD` | the MySQL admin password |
| `DB_NAME` | `travelgo` |
| `DB_SSL` | `true` (Azure MySQL needs an encrypted connection; see `db.js`) |
| `JWT_SECRET` | a long random text |
| `JWT_EXPIRES_HOURS` | `24` |

Azure sets `PORT` itself, and `server.js` already reads it.

### 4. Connect GitHub Actions
1. In the web app: **Overview → Download publish profile**.
2. In GitHub (repository admin): **Settings → Secrets and variables → Actions → New repository secret**:
   name `AZURE_WEBAPP_PUBLISH_PROFILE`, value = the whole content of the downloaded file.
3. Delete the downloaded file. If it ever leaks, use **Overview → Reset publish profile** and update the secret.

From now on every push to `main` that passes the tests is deployed (see the **Actions** tab).

### 5. Create the admin account
Every account created on the Sign Up page is a normal user. To create an admin, run `utils/create-admin.js`
against the Azure database, with the settings given only in the current PowerShell window:

```powershell
$env:DB_HOST = "<server>.mysql.database.azure.com"
$env:DB_USER = "<admin user>"
$env:DB_NAME = "travelgo"
$env:DB_SSL = "true"
$env:DB_PASSWORD = Read-Host "Database password"
$env:ADMIN_EMAIL = "admin@travelgo.com"
$env:ADMIN_PASSWORD = Read-Host "New admin password"
node utils/create-admin.js
```

Close the window afterwards.

### 6. Check the site
1. Open the live site, register, log in and open a hotel.
2. Log in as the admin and open the admin dashboard.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Deploy job fails with *401* or *publish profile* | The secret is missing or incomplete. Download the publish profile again and update the secret, then **Re-run all jobs**. |
| Site shows *Application Error* | Web App → **Log stream** shows the error. Usually a wrong app setting. |
| Hotels do not load / login fails | Check the app settings above (including `DB_SSL=true`) and that the MySQL server is **started**. |
| First load is slow | The Free F1 plan sleeps when nobody uses it; the first request wakes it (up to a minute). |

## Saving credit
The database uses the student credit when it runs past the free hours. Stop it when it is not needed
(MySQL server → **Overview → Stop**) and start it again before a demo.
