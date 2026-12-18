<div align="center">

<img src="docs/banner.png" alt="CareerPath AI" width="100%" />

# CareerPath AI

### From CV to your first job — with AI guiding every step

<a href="https://careerpath-ai-az.netlify.app"><img src="https://img.shields.io/badge/▶_Try_it_live-careerpath--ai--az.netlify.app-7C3AED?style=for-the-badge" alt="Try it live" /></a>
<a href="https://careerpath-ai-az.netlify.app/help"><img src="https://img.shields.io/badge/Help_center-FAQ_·_Install_guide-1B1535?style=for-the-badge" alt="Help center" /></a>

<br/>

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![.NET](https://img.shields.io/badge/.NET_10-512BD4?style=flat-square&logo=dotnet&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=flat-square&logo=pwa&logoColor=white)
![Languages](https://img.shields.io/badge/AZ_·_EN_·_RU-3-7C3AED?style=flat-square)

**Built for the ideathon “AI and the Future of Work” · December 2026**

</div>

---

## 💡 The problem

Students and young job seekers hear the same thing everywhere: *“experience required”*.
They don't know **what to learn**, **how much it costs**, **where to apply**, or **how to pass an interview**.
Hundreds of courses, dozens of rejections, zero feedback.

## ✨ The solution

CareerPath AI reads your CV and builds your personal path to a job — step by step, in your language, with real prices in AZN.

<div align="center">
<img src="docs/demo.gif" alt="CareerPath AI demo" width="80%" />
</div>

## 🚀 What it does

| | | |
|:---:|---|---|
| 📄 | **CV analysis** | AI scores your CV (0–100), finds your skills, strengths and what to improve |
| 🎯 | **Skill gap** | Pick *any* profession — even accountant or designer — and see your match % and missing skills |
| 📚 | **Learning plan** | Free and paid courses for every missing skill, with the **total cost in AZN** |
| 💼 | **Experience Hub** | Real internships, projects and volunteering in Azerbaijan, **ranked by match** |
| 🎤 | **Interview Coach** | AI asks questions for your profession, you answer **by text or voice**, get a score 0–10 and advice |
| 🗂️ | **Portfolio Builder** | Real project ideas for your profession, with step-by-step tasks and free tools only |

Plus: 🌍 3 languages · 🌗 light & dark theme · 📱 installs as an app (PWA) · ❓ public help center

## 📸 Screenshots

<table>
<tr>
<td width="50%"><b>Dashboard</b><br/><img src="docs/screens/dashboard.png" alt="Dashboard" /></td>
<td width="50%"><b>CV analysis & skill gap</b><br/><img src="docs/screens/profile.png" alt="Profile" /></td>
</tr>
<tr>
<td><b>Learning plan with costs</b><br/><img src="docs/screens/learning.png" alt="Learning" /></td>
<td><b>Experience Hub</b><br/><img src="docs/screens/experience.png" alt="Experience Hub" /></td>
</tr>
<tr>
<td><b>AI Interview Coach</b><br/><img src="docs/screens/interview.png" alt="Interview Coach" /></td>
<td><b>Portfolio Builder</b><br/><img src="docs/screens/portfolio.png" alt="Portfolio" /></td>
</tr>
</table>

## 🏗️ Architecture

```mermaid
flowchart LR
    U["👤 User<br/>phone · laptop"] --> F["⚛️ React PWA<br/>Netlify"]
    F -- "REST API + JWT" --> B["⚙️ ASP.NET Core API<br/>Render · Docker"]
    B --> D[("🐘 PostgreSQL<br/>Neon")]
    B -- "CV · questions · answers" --> AI["✨ Google Gemini"]
```

🔒 Phone numbers and e-mails are **removed from the CV** before it is sent to AI. Passwords are hashed. Data is never sold.

## 🧰 Tech stack

| Layer | Technologies |
|---|---|
| **Frontend** | React · Vite · React Router · i18next · Axios · vite-plugin-pwa |
| **Backend** | ASP.NET Core Web API (.NET 10) · Entity Framework Core · ASP.NET Identity + JWT · PdfPig |
| **Database** | PostgreSQL |
| **AI** | Google Gemini API |
| **Hosting** | Netlify · Render (Docker) · Neon |

## 💰 Costs

| | Now | 1,000 active users | 10,000 active users |
|---|:---:|:---:|:---:|
| **Platform / month** | 0 AZN | ≈ 136 AZN | ≈ 1,155 AZN |
| **Per user** | 0 AZN | **≈ 0.14 AZN** | **≈ 0.12 AZN** |

Free for users. Full breakdown on the [help page](https://careerpath-ai-az.netlify.app/help#costs).

## 🛠️ Run locally

<details>
<summary><b>Show setup steps</b></summary>

### Requirements
.NET 10 SDK · Node.js 22+ · PostgreSQL 17 (e.g. in Docker) · Google Gemini API key

### 1. Database
```bash
docker run -d --name careerpath-db -e POSTGRES_PASSWORD=<your-password> -p 5432:5432 postgres:17
```

### 2. Backend
```bash
cd backend/CareerPath.Api
dotnet user-secrets set "ConnectionStrings:Default" "Host=localhost;Port=5432;Database=careerpath;Username=postgres;Password=<your-password>"
dotnet user-secrets set "Jwt:Key" "<a long random string, 32+ characters>"
dotnet user-secrets set "Gemini:ApiKey" "<your Gemini API key>"
dotnet run
```
Migrations and seed data (courses, opportunities) are applied automatically. API docs: `http://localhost:5106/scalar`

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. The API address is in `frontend/.env.development` (`VITE_API_URL`).

### Production configuration
Secrets are never stored in the repository. On Render they are environment variables:
`ConnectionStrings__Default`, `Jwt__Key`, `Gemini__ApiKey`, `Cors__Origins__0`, `Cors__Origins__1`.

</details>

## 🗺️ Roadmap

- [x] CV analysis, skill gap, learning plan, Experience Hub, Interview Coach, Portfolio
- [x] 3 languages, themes, PWA, help center
- [ ] Password reset, Google sign-in, e-mail confirmation
- [ ] Week-by-week career roadmap and application tracker
- [ ] Partnerships with employers and universities
- [ ] App Store and Google Play

## 👥 Team

| | Name | Role |
|:---:|---|---|
| 🎨 | Leyla Əliyeva | UI/UX designer |
| 💻 | Jalə Həsənli | AI specialist, full-stack developer |
| 📊 | Cavid Zeynallı | Data analyst |
| 📋 | Firuzə Əliyeva | Project manager |
| 🔎 | Mehriban Məmmədova | Researcher |

<div align="center">

---

**Questions?** jalahasanli07@gmail.com

Made with 💜 in Baku

</div>
