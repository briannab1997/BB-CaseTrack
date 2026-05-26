# CaseTrack CRM

CaseTrack is a mock CRM-style case management dashboard built for my software engineering portfolio. I wanted this project to show practical enterprise workflow thinking: customer cases, priorities, ownership, SLA tracking, status movement, and follow-up notes.

![CaseTrack dashboard](assets/casetrack-dashboard.png)

## Why I Built It

I built CaseTrack because a lot of real software jobs are not just about making pages look nice. They are about helping teams manage work, track details, and make the next step clear. This project connects well with customer support, healthcare operations, enterprise systems, and internal business tools.

The app is intentionally static so it can run for free on GitHub Pages, but it is structured with a mock service layer so it feels closer to a real application. The case data, owner workload, status updates, and API response viewer are all organized in a way that could later connect to a real backend.

## Screenshots

### Dashboard

![CaseTrack dashboard](assets/casetrack-dashboard.png)

### Case Details

![CaseTrack case detail drawer](assets/casetrack-detail.png)

## What It Does

- Displays customer cases in a CRM-style workflow board
- Tracks New, In Progress, Waiting on Customer, and Closed cases
- Shows case priority, customer mood, channel, assigned owner, and SLA timing
- Opens a case detail drawer with notes, owner information, and activity history
- Lets cases move between workflow statuses
- Includes search, priority filtering, and owner filtering
- Shows team workload by case owner
- Includes a mock API response viewer for summary, cases, owners, and activities
- Saves demo updates in local storage and includes a reset option

## Tech Stack

- HTML
- CSS
- JavaScript
- Local storage
- Mock service layer
- Node-based tests
- GitHub Pages-ready static structure

## Run Locally

```bash
npm start
```

Then open:

```text
http://localhost:8000
```

## Run Tests

```bash
npm test
```

## What I Would Add Next

- Real backend with Node and Express
- Database storage for cases, users, and activity notes
- Role-based views for agents, managers, and admins
- File attachments for case documentation
- SLA alerts and escalation rules
- Reporting charts for case volume and response time

## Portfolio Note

CaseTrack is meant to show that I can build business-focused software, not just visual demos. It highlights workflow design, state management, testing, mock backend structure, and the kind of internal tool thinking that matters in enterprise environments.
