# Deployment Guide (Azure for Students)

TravelGo needs two things online: a **Node.js web app** and a **MySQL database**.
Azure for Students (from the GitHub Student Developer Pack) gives free credit and does not need a credit card.

## 1. Activate the student offer
1. Open https://education.github.com/pack and sign in with GitHub.
2. Find **Microsoft Azure** and activate **Azure for Students** with your university e-mail.

## 2. Create the MySQL database
1. In the Azure portal: **Create a resource → Azure Database for MySQL – Flexible Server**.
2. Choose: region close to Egypt (e.g. *Italy North* or *West Europe*), workload **For development or hobby projects** (Burstable B1ms), MySQL **8.0**.
3. Set an admin user name and password (keep them private).
4. **Networking:** allow *public access*, tick **Allow public access from any Azure service**, and add your current IP address.
5. **Server parameters:** set `require_secure_transport` to **OFF**.
   `db.js` connects without SSL. A safer option is to keep SSL on and add an `ssl` setting to the pool in `db.js`.
6. Connect from MySQL Workbench with the server name (`xxxx.mysql.database.azure.com`), create a database named `travelgo`, and run in order:
   `database/schema.sql`, `database/seed.sql`, `database/new_hotels.sql`, `database/real_photos.sql`.

## 3. Create the web app
1. **Create a resource → Web App**.
2. Publish: **Code**, runtime stack: **Node 20 LTS**, operating system: **Linux**, pricing plan: **Free F1** or **Basic B1**.
3. After it is created, open **Settings → Environment variables** and add:

| Name | Value |
|---|---|
| `DB_HOST` | `xxxx.mysql.database.azure.com` |
| `DB_USER` | the MySQL admin user |
| `DB_PASSWORD` | the MySQL admin password |
| `DB_NAME` | `travelgo` |
| `JWT_SECRET` | a long random text |
| `JWT_EXPIRES_HOURS` | `24` |

Azure sets `PORT` itself, and `server.js` already reads it.

## 4. Connect GitHub
1. In the web app: **Deployment Center → Source: GitHub**.
2. Sign in, choose the repository `AhmedAdel1212/software-project` and the branch `main`.
3. Azure adds a GitHub Actions workflow to `.github/workflows/` that deploys every push to `main`.

## 5. Create the admin account
Point your local `.env` at the Azure database (same values as step 3) and run:
```
npm run create-admin
```
Then switch your `.env` back to your local database.

## 6. Check and publish the link
1. Open `https://<your-app-name>.azurewebsites.net`.
2. Register, log in and open a hotel.
3. Put the link in `README.md` under **Live demo** and in the repository's **About** box on GitHub.
