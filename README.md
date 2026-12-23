# Minimalistic Task Planner

A small, browser-based task planner for creating and organizing everyday tasks. The dashboard is available in `index.html`; the monthly calendar is in `calendar.html`.

## Features

- Add, edit, delete and complete tasks.
- Set a title, description, due date, category, priority and status.
- Search by title, filter by category and sort tasks.
- View tasks grouped by due date and see overdue labels.
- Browse the monthly calendar and open a task for editing.
- Switch between light and dark themes.

The available categories are **Personal**, **College**, **Work** and **Other**.

## Technology

- HTML5 and CSS3
- Vanilla JavaScript
- Bootstrap 5
- Browser LocalStorage

Tasks and the selected theme are stored in LocalStorage in the current browser. They remain available after reload, but are not synced across browsers or devices. No server or database is used.

## Run locally

Open `index.html` in a browser. Bootstrap styling is loaded from jsDelivr and requires an internet connection.

## Deploy with GitHub Pages

1. Push the project files to the repository's `main` branch. Keep `index.html` and `calendar.html` in the repository root.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/ (root)**, then save.
5. After the Pages workflow succeeds, open the site URL shown in the Pages settings. The calendar is available at `calendar.html` under that site.
