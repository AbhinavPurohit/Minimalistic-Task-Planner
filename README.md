# Minimalistic Task Planner

#### Video Demo: https://youtu.be/OY44-dPpJHc
#### Website Link: https://abhinavpurohit.github.io/Minimalistic-Task-Planner/

#### Description:

Minimalistic Task Planner is a simple browser-based task planner I built for my CS50x final project. It helps keep track of daily tasks, deadlines, and progress without forcing you to sign up or log in—everything stays saved locally in your own browser.

I made it mainly because my college assignments, personal errands, and random deadlines kept ending up scattered across different apps and notes. Full productivity platforms felt like way too much setup for what I actually needed, so I wanted something small that puts everything in one spot.

On the main dashboard, you can add tasks with a title, description, due date, category, priority, and status, and edit or delete them whenever needed. Each task moves through three statuses (`To Do`, `In Progress`, and `Done`), and you can update that status straight from the task list without opening the full edit view.

Tasks fall into four preset categories: `Personal`, `College`, `Work`, and `Other`. There's a search bar to find tasks by title, a category filter, and sorting by creation date, due date, or priority. Anything past its due date gets flagged as overdue as long as it isn't marked `Done`.

At a glance, counters show your total, pending, and completed tasks. On the right side of the dashboard, there's also a panel that groups tasks by due date so you can see what's coming up without leaving the page—tasks without a due date simply don't show up there.

There's a separate calendar page with a monthly view where you can flip between months or jump back to the current month. Days that have tasks show a marker; clicking a date lists whatever is scheduled for that day, and clicking a task lets you open and edit it.

It also includes light and dark modes, and your theme choice is saved so the page looks the same the next time you open it.

#### Technologies Used:

- **HTML5 & CSS3** – Structure for the dashboard, forms, nav bar, task list, and calendar page, plus custom styling, responsive layout tweaks, and light/dark themes.
- **Bootstrap 5** – Loaded from jsDelivr CDN to speed up basic UI components and responsive grid utilities without writing everything from scratch.
- **Vanilla JavaScript** – Runs all the interactive parts: creating, editing, and deleting tasks, searching, filtering, sorting, status updates, counters, and building the calendar grid. I skipped JS frameworks on purpose to keep the project lightweight and practice core JavaScript directly.
- **LocalStorage** – Saves both tasks (serialized to JSON and parsed back on load) and the selected theme right in the browser, so data sticks around across refreshes with no backend or database needed.

#### File Structure:

- `index.html` – The main dashboard with the task form, counters, search/filter/sort controls, task list, and right-side due-date panel.
- `calendar.html` – Dedicated monthly calendar page with month controls, date selection, task markers, and the list of tasks for whichever day you pick.
- `css/style.css` – All custom styles across both pages, covering the dashboard, date panel, calendar grid, responsive breakpoints, and light/dark mode variables/overrides.
- `js/app.js` – Main dashboard logic for CRUD operations, quick status changes, search/filter/sort, counter updates, rendering the due-date panel, and the theme toggle.
- `js/calendar.js` – Generates the monthly calendar grid, handles month navigation, highlights today and the selected date, marks days that have tasks, and renders that day's task list.
- `js/storage.js` – Wrapper around LocalStorage for reading/writing tasks, normalizing stored task records, and saving/loading the theme preference.
- `README.md` – Project overview, features, file breakdown, and design choices.

#### Design Decisions:

Using LocalStorage instead of setting up a backend and database was the biggest call. Since this is meant for one person tracking tasks in their own browser, server storage felt unnecessary—and keeping everything client-side meant I could deploy it straight to GitHub Pages for free.

Pairing Bootstrap 5 with custom CSS gave me a quick baseline for layout and controls while letting me keep the look pared down instead of cluttered. Moving the calendar onto its own page came from the same idea: the main dashboard stays focused on working through the task list, while the calendar still gives you a proper date-based view when you need it.

I also split the JavaScript across three files (`app.js`, `calendar.js`, and `storage.js`) instead of dumping everything into one script, which made debugging and editing way easier as the project grew.

#### Running Locally:

No server, database, or install step is needed. You can use the hosted version or just open `index.html` directly in a browser. Because Bootstrap 5 is pulled from the jsDelivr CDN, you'll need an internet connection for Bootstrap's styles and components to load properly.

#### Deployment:

Hosted as a static site on GitHub Pages—since all logic and storage live in the browser, no server-side setup is involved.

#### AI Assistance

I used ChatGPT as a learning and development assistant during this project. It helped me understand JavaScript concepts, explore implementation approaches, debug errors, review code, and improve documentation. I reviewed and tested the suggestions and made decisions about the project's features, structure, and implementation. I am responsible for understanding and explaining the submitted code.

**Live Application:** https://abhinavpurohit.github.io/Minimalistic-Task-Planner/

**GitHub Repository:** https://github.com/AbhinavPurohit/Minimalistic-Task-Planner
#### 
