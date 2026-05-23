# 📋 Task Manager — Full Stack di Kubernetes

Aplikasi Task Manager sederhana yang dibangun dengan **React**, **Node.js/Express**, dan **PostgreSQL**, dikemas dalam **Docker**, dan di-deploy ke **Kubernetes** menggunakan Minikube.

---

## 🏗️ Arsitektur

```
Browser
   │
   ▼
Ingress (nginx) → taskmanager.local
   │
   ├── /api/*  →  Backend Service (Express:3000)
   │                    │
   │                    ▼
   │             PostgreSQL (port 5432)
   │
   └── /      →  Frontend Service (React+Nginx:80)
```

---

## 🧰 Prerequisites — Install Ini Dulu

### 1. Docker Desktop
Download dan install sesuai OS:
- **Windows/Mac**: https://www.docker.com/products/docker-desktop
- **Linux**: https://docs.docker.com/engine/install/

Verifikasi instalasi:
```bash
docker --version
# Docker version 24.x.x
```

### 2. Minikube
- **Windows** (PowerShell sebagai Administrator):
```powershell
winget install Kubernetes.minikube
```
- **Mac**:
```bash
brew install minikube
```
- **Linux**:
```bash
curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
sudo install minikube-linux-amd64 /usr/local/bin/minikube
```

Verifikasi:
```bash
minikube version
```

### 3. kubectl
- **Windows** (PowerShell sebagai Administrator):
```powershell
winget install Kubernetes.kubectl
```
- **Mac**:
```bash
brew install kubectl
```
- **Linux**:
```bash
curl -LO "https://dl.k8s.io/release/$(curl -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install kubectl /usr/local/bin/kubectl
```

Verifikasi:
```bash
kubectl version --client
```

---

## 📁 Struktur Project

```
task-traker/
├── backend/
│   ├── index.js            # Express API server
│   ├── package.json        # Dependencies Node.js
│   ├── Dockerfile          # Docker image backend
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   └── App.jsx         # React app
│   ├── Dockerfile          # Docker image frontend (multi-stage)
│   ├── nginx.conf          # Konfigurasi Nginx
│   └── .dockerignore
├── k8s/
│   ├── postgres-secret.yml # Credentials database
│   ├── postgres.yml        # PostgreSQL deployment + PVC + Service
│   ├── backend.yml         # Backend deployment + Service
│   ├── frontend.yml        # Frontend deployment + Service
│   └── ingress.yml         # Ingress routing rules
├── docker-compose.yml      # Untuk development lokal
└── README.md
```

---

## 🚀 Cara Menjalankan

### Option A — Development Lokal (Docker Compose)
Cara paling cepat untuk coba aplikasi tanpa Kubernetes.

**Langkah 1** — Clone project
```bash
git clone <url-repo-kamu>
cd task-traker
```

**Langkah 2** — Jalankan semua service sekaligus
```bash
docker compose up --build
```

**Langkah 3** — Buka browser
```
http://localhost
```

**Langkah 4** — Matikan saat selesai
```bash
docker compose down
```

---

### Option B — Deploy ke Kubernetes (Minikube)

#### PERTAMA KALI SETUP

**Langkah 1** — Clone project
```bash
git clone <url-repo-kamu>
cd task-traker
```

**Langkah 2** — Start Minikube
```powershell
minikube start --driver=docker
```
Tunggu sampai muncul pesan cluster siap.

**Langkah 3** — Enable Ingress addon
```powershell
minikube addons enable ingress
```
Tunggu sampai selesai (bisa 1-2 menit).

**Langkah 4** — Build Docker image
```bash
# Build backend
docker build -t taskmanager-backend:v1 ./backend

# Build frontend
docker build -t taskmanager-frontend:v1 ./frontend
```

**Langkah 5** — Load image ke Minikube
```powershell
minikube image load taskmanager-backend:v1
minikube image load taskmanager-frontend:v1
```

**Langkah 6** — Deploy ke Kubernetes
```powershell
kubectl apply -f k8s/
```

**Langkah 7** — Tunggu semua pod Running
```powershell
kubectl get pods -w
```
Tunggu sampai semua pod STATUS = `Running`, lalu tekan `Ctrl+C`.

Output yang diharapkan:
```
NAME                        READY   STATUS    RESTARTS
postgres-xxx                1/1     Running   0
backend-xxx                 1/1     Running   0
backend-yyy                 1/1     Running   0
frontend-xxx                1/1     Running   0
frontend-yyy                1/1     Running   0
```

**Langkah 8** — Tambahkan host entry

> **Windows** — buka PowerShell sebagai **Administrator**:
```powershell
Add-Content -Path "C:\Windows\System32\drivers\etc\hosts" -Value "127.0.0.1 taskmanager.local"
```

> **Mac/Linux**:
```bash
echo "127.0.0.1 taskmanager.local" | sudo tee -a /etc/hosts
```

**Langkah 9** — Jalankan Minikube tunnel
> Buka terminal **baru**, jalankan perintah ini, dan **biarkan tetap terbuka**:
```powershell
minikube tunnel
```

**Langkah 10** — Buka aplikasi di browser
```
http://taskmanager.local
```

🎉 Aplikasi sudah berjalan di Kubernetes!

---

## 🔄 Stop & Start Kembali

### Mematikan
```powershell
# 1. Stop minikube tunnel → tekan Ctrl+C di terminal tunnel

# 2. Hapus resource di cluster (file .yml TIDAK terhapus)
kubectl delete -f k8s/

# 3. Stop minikube
minikube stop
```

### Menghidupkan Kembali
```powershell
# 1. Start minikube
minikube start --driver=docker

# 2. Load ulang image (wajib setiap kali start ulang)
minikube image load taskmanager-backend:v1
minikube image load taskmanager-frontend:v1

# 3. Deploy ulang
kubectl apply -f k8s/

# 4. Tunggu pod Running
kubectl get pods -w

# 5. Jalankan tunnel di terminal baru
minikube tunnel

# 6. Buka browser → http://taskmanager.local
```

---

## 🛠️ Troubleshooting

### Pod tidak Running
```powershell
# Lihat detail error
kubectl describe pod <nama-pod>

# Lihat logs
kubectl logs deployment/backend
kubectl logs deployment/frontend
kubectl logs deployment/postgres
```

### Tidak bisa akses http://taskmanager.local
```powershell
# Pastikan tunnel jalan di terminal tersendiri
minikube tunnel

# Cek ingress sudah dapat address
kubectl get ingress

# Test backend langsung
kubectl port-forward deployment/backend 3001:3000
# Lalu akses http://localhost:3001/health
```

### Image tidak ditemukan saat deploy
```powershell
# Build ulang image
docker build -t taskmanager-backend:v1 ./backend
docker build -t taskmanager-frontend:v1 ./frontend

# Load ulang ke minikube
minikube image load taskmanager-backend:v1
minikube image load taskmanager-frontend:v1

# Restart deployment
kubectl rollout restart deployment/backend
kubectl rollout restart deployment/frontend
```

### Windows — Error path di Git Bash
Gunakan PowerShell atau tambahkan ini di Git Bash:
```bash
export MSYS_NO_PATHCONV=1
```

---

## 🔌 API Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/tasks` | Ambil semua task |
| POST | `/api/tasks` | Tambah task baru |
| PATCH | `/api/tasks/:id` | Toggle done/undone |
| DELETE | `/api/tasks/:id` | Hapus task |
| GET | `/health` | Health check |

Contoh pakai curl:
```bash
# Ambil semua tasks
curl http://taskmanager.local/api/tasks

# Tambah task baru
curl -X POST http://taskmanager.local/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Task baru saya"}'
```

---

## 🗄️ Akses Database Langsung

```powershell
# Masuk ke PostgreSQL
kubectl exec -it deployment/postgres -- psql -U admin -d taskdb

# Perintah yang berguna di dalam psql
\dt                    # lihat semua tabel
SELECT * FROM tasks;   # lihat semua task
\q                     # keluar
```

---

## 📦 Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | React + Vite |
| Backend | Node.js + Express |
| Database | PostgreSQL 16 |
| Containerization | Docker |
| Orchestration | Kubernetes (Minikube) |
| Reverse Proxy | Nginx |
| Service Mesh | Kubernetes Ingress (nginx) |





# Ini cuma tambahan aja
### Stop semua docker container running
```bash
    docker stop $(docker ps -aq) && docker rm $(docker ps -aq)
```

### 1. Rebuild image
```bash
    docker build -t taskmanager-frontend:v1 ./frontend
```
### 2. Load ke minikube
```bash
    minikube image load taskmanager-frontend:v1
```
### 3. Restart deployment
```bash
    kubectl rollout restart deployment/frontend
```
### 4. Monitor pod
```bash
    kubectl get pods -w
```
### 1. Scale down pod
```bash
kubectl scale deployment frontend --replicas=0
```

### Akses pod database
```bash
kubectl exec -it deployment/postgres -- psql -U <userdb> -d <namadb>
```



# Stop & Start Kubernetes Project 🔄

## STOP — Matikan Semuanya

### Langkah 1 — Stop minikube tunnel
Di terminal yang jalan `minikube tunnel`, tekan:
```
Ctrl + C
```

### Langkah 2 — Hapus semua resource di cluster
```powershell
cd /d/Users/Documents/Learn/task-traker
kubectl delete -f k8s/
```
> ✅ File .yml di laptop TIDAK terhapus, hanya resource di cluster yang dihapus

### Langkah 3 — Stop minikube
```powershell
minikube stop
```
> Cluster "tidur", data tetap tersimpan. Bisa dinyalakan lagi kapanpun.

### Langkah 4 — Pastikan bersih
```powershell
docker ps
```
> Harusnya tidak ada container yang jalan selain yang memang kamu mau.

---

## START — Nyalakan Kembali

### Langkah 1 — Start minikube
```powershell
minikube start --driver=docker
```
> Tunggu sampai muncul: "kubectl is now configured to use minikube"

### Langkah 2 — Pastikan cluster siap
```powershell
kubectl get nodes
```
> Harus muncul STATUS = Ready

### Langkah 3 — Load image ke minikube
```powershell
minikube image load taskmanager-backend:v1
minikube image load taskmanager-frontend:v1
```
> Wajib dilakukan lagi karena image di minikube hilang saat cluster di-stop

### Langkah 4 — Deploy semua resource
```powershell
cd /d/Users/Documents/Learn/task-traker
kubectl apply -f k8s/
```

### Langkah 5 — Tunggu semua pod Running
```powershell
kubectl get pods -w
```
> Tunggu sampai semua STATUS = Running, lalu Ctrl+C

### Langkah 6 — Jalankan minikube tunnel
```powershell
minikube tunnel
```
> Biarkan terminal ini tetap terbuka selama aplikasi dipakai!

### Langkah 7 — Buka aplikasi
Buka browser ke:
```
http://taskmanager.local
```

---

## Catatan Penting

| Kondisi | Penjelasan |
|---|---|
| `minikube stop` | Cluster tidur, image & data tersimpan |
| `minikube delete` | Cluster dihapus total, harus setup ulang dari awal |
| `kubectl delete -f k8s/` | Resource di cluster dihapus, file .yml aman |
| Image hilang setelah stop | Normal! Selalu load ulang image setelah `minikube start` |
| minikube tunnel harus tetap jalan | Kalau ditutup, aplikasi tidak bisa diakses dari browser |










