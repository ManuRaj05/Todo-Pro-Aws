# To-Do Pro — Manual AWS EC2 Deployment

## Project overview

To-Do Pro is a React single-page application that I built and deployed as a static production website on an AWS EC2 virtual machine. I configured the AWS resources and Linux web server manually through the AWS Management Console and SSH. I built the frontend locally with Vite, transferred the generated files to EC2 with SCP, and configured Nginx to serve them over HTTP.

**This deployment was performed manually. It does not use Terraform, CloudFormation, Ansible, or another infrastructure-as-code or configuration-management tool.**

The key deployment concept is that React does not run as a development server on EC2. Vite creates static production assets locally, and Nginx serves those files to visitors' browsers.

## Project details

- **Frontend:** React 19
- **Build tool:** Vite 7
- **Cloud provider:** AWS
- **Compute:** Amazon EC2, `t3.micro`
- **Operating system:** Amazon Linux 2023
- **Web server:** Nginx
- **Network controls:** VPC, public subnet, Internet Gateway route, EC2 security group
- **Remote administration:** SSH using an EC2 key pair
- **File transfer:** SCP over SSH
- **Website content:** Static files generated in `dist/`

The application supports task creation, editing, completion, deletion, filtering and sorting; summary counts and charts; date-range reports and PDF export; browser notifications; and browser-local persistence through `localStorage`. It has no application backend or server-side database, so locally stored tasks are specific to the browser and device where they were entered.

## Architecture

```text
Developer's Ubuntu machine
  ├─ React source code
  ├─ npm install
  ├─ npm run build
  └─ dist/ production files
          │
          └── SCP over SSH
                 │
                 ▼
         AWS EC2 instance
         Amazon Linux 2023
         └─ Nginx
             └─ /usr/share/nginx/html
                    │
                    └── HTTP on port 80
                           │
                           ▼
                    Visitor's browser
```

At runtime, the browser downloads the HTML, CSS, JavaScript and other static assets from Nginx. React executes in the browser; it is not being served by Vite's development server on EC2.

## What I configured manually

### AWS networking and compute

1. Launched an EC2 instance from the AWS Management Console using the Amazon Linux 2023 AMI and `t3.micro` instance type.
2. Placed it in an existing VPC and a public subnet. I selected an existing network rather than claiming that I created the VPC itself.
3. Confirmed that the subnet's route table had a default route (`0.0.0.0/0`) to an Internet Gateway and that the instance had a public IPv4 address.
4. Created and attached an EC2 security group with inbound rules for:
   - **SSH / TCP 22:** restricted to my current public IPv4 address using a `/32` source CIDR.
   - **HTTP / TCP 80:** open to visitors (`0.0.0.0/0`) so the public website could be reached.
5. Used the generated EC2 key pair for key-based SSH authentication. I corrected the private-key file permissions to owner-read-only (`chmod 400`) before connecting.

### Server setup and web hosting

1. Connected as the Amazon Linux default user, `ec2-user`, using SSH.
2. Installed Nginx using Amazon Linux 2023's DNF package manager.
3. Enabled and started Nginx with systemd so it started immediately and would start after a reboot.
4. Created a staging directory in the EC2 user's home directory for the website files.
5. Copied the local production build to EC2 over SCP.
6. Verified the transferred files, then copied them into Nginx's document root at `/usr/share/nginx/html/` with elevated privileges.
7. Opened the instance's public IPv4 address in a browser and confirmed that the application and its static assets loaded.

## Deployment walkthrough

The commands below show the process with placeholders. Replace them with your own local project path, private-key path, and current EC2 public IP. Do not publish a private key, real key path, personal IP address, or a temporary public IP in a public portfolio.

### 1. Prepare and build locally

From the project directory on Ubuntu:

```bash
npm install
npm run build
```

Vite writes the deployable static site to `dist/`. The build includes an `index.html` file and generated assets such as JavaScript and CSS bundles. The EC2 server does not need Node.js or the project's development dependencies to serve these files.

The Vite configuration uses `base: '/'`, which makes generated asset URLs resolve from the root of the EC2 website (for example, `/assets/...`). This is appropriate for a site opened at the root of a public IP address. A GitHub Pages project site typically uses a repository subpath instead, so its base-path configuration may differ.

### 2. Connect to EC2

Restrict the private key's permissions locally, then connect with the EC2 username and current public IP:

```bash
chmod 400 /path/to/ec2-key.pem
ssh -i /path/to/ec2-key.pem ec2-user@<EC2_PUBLIC_IP>
```

A timeout indicates a network reachability issue rather than a key-authentication failure. In this deployment, the SSH security-group source needed to be updated after my public IP changed. Once network access was fixed, SSH also rejected the key until its permissions were restricted.

### 3. Install and start Nginx on EC2

Run these commands in the SSH session:

```bash
sudo dnf install nginx -y
sudo systemctl enable --now nginx
sudo systemctl status nginx
```

The expected service state is `active (running)`. `enable --now` both starts Nginx immediately and enables it to start during future boots.

### 4. Create a staging directory on EC2

Still on EC2:

```bash
mkdir -p /home/ec2-user/todo-pro
```

The destination directory must exist on the remote machine. Creating a directory on the Ubuntu laptop does not create it on EC2.

### 5. Transfer the build from Ubuntu to EC2

Run this from the local project directory (not from the EC2 shell):

```bash
scp -i /path/to/ec2-key.pem -r dist/. ec2-user@<EC2_PUBLIC_IP>:/home/ec2-user/todo-pro/
```

SCP uses SSH to transfer the contents of `dist/`. The `/.` source notation copies the directory contents, including hidden files if present, rather than nesting the `dist` directory inside the destination.

### 6. Publish the files through Nginx

Back in the EC2 SSH session:

```bash
ls -la /home/ec2-user/todo-pro
sudo cp -r /home/ec2-user/todo-pro/. /usr/share/nginx/html/
```

Nginx's default document root on this server is `/usr/share/nginx/html/`. The copy requires `sudo` because this is a system-managed directory.

### 7. Verify the deployment

Open the current EC2 public IPv4 address in a browser using HTTP:

```text
http://<EC2_PUBLIC_IP>/
```

A successful result confirms that the instance is reachable, the security group permits HTTP, Nginx is serving the document root, and the browser can retrieve the application's assets. The public IPv4 address may change when an instance is stopped and started unless an Elastic IP is configured, so the address should be checked in the EC2 console after a restart.

## Troubleshooting I worked through

| Symptom | Cause and resolution |
| --- | --- |
| SSH command could not find the key | Corrected the local key-file path. |
| SSH connection timed out | Updated the security-group SSH source to my current public IP with a `/32` CIDR. |
| SSH reported `UNPROTECTED PRIVATE KEY FILE` | Restricted the private-key permissions with `chmod 400`. |
| SCP reported that the remote path did not exist | Created the staging directory on EC2 before copying files. |
| Frontend assets would not resolve from the site root | Set Vite's production `base` to `/` and rebuilt the application. |
| Nginx still showed its default site | Copied the production build into Nginx's actual document root. |

## Security and cost considerations

- SSH access was restricted to my own current public IP, not exposed to all IPv4 addresses. If that address changes, the security-group rule must be updated.
- HTTP was publicly accessible on port 80 to allow website visitors. This project did not configure HTTPS or a custom domain.
- The EC2 key pair's private key stayed on the local machine and should never be committed to Git or included in a portfolio.
- The instance used an automatically assigned public IPv4 address; it can change after a stop/start. An Elastic IP is a separate option and may have cost implications.
- Stopping an instance generally stops its compute charges, but attached EBS storage and other resources may continue to incur charges. Terminating an instance is destructive and should only be done when its data is no longer needed.
- AWS pricing and free-tier eligibility depend on account, region, and current AWS terms. Check the billing console and pricing information rather than assuming the instance is free.

## What this project demonstrates

- Building a React frontend into production-ready static assets.
- Understanding the distinction between a frontend build and a development server.
- Manually provisioning an EC2 instance through the AWS console.
- Using public-subnet routing, an Internet Gateway, public IPv4, and security-group rules to provide connectivity.
- Administering Amazon Linux 2023 over SSH with key-based authentication.
- Applying least-access practices to an SSH key file and SSH ingress rule.
- Installing and managing Nginx with DNF and systemd.
- Moving deployment artifacts securely with SCP and publishing them from Nginx's document root.
- Diagnosing common network, file-permission, path, and web-root issues.

## Scope and honest description

This was a **manual EC2 deployment**, not an automated infrastructure deployment. AWS resources were created and configured through the AWS Management Console, and server setup and file publishing were performed through SSH commands. No Terraform, CloudFormation, Ansible, CI/CD pipeline, backend API, database, HTTPS certificate, or custom domain was part of this deployment.

## Portfolio-ready summary

> Built and manually deployed a React 19 and Vite frontend to AWS EC2 running Amazon Linux 2023. Configured public access using an EC2 security group, installed and enabled Nginx, built production assets locally, transferred them over SSH with SCP, and published them from Nginx's document root. Troubleshot SSH network rules, private-key permissions, remote directory paths, and Vite asset base paths. The project demonstrates a manual cloud deployment; it does not use Terraform or other infrastructure-as-code tooling.

## Suggested resume bullets

- Manually deployed a React/Vite single-page application to an AWS EC2 `t3.micro` instance running Amazon Linux 2023, serving the production build with Nginx.
- Configured EC2 security-group access for public HTTP traffic and administrator-only SSH; used SSH key authentication and SCP to transfer deployment artifacts.
- Diagnosed and resolved connectivity, SSH key-permission, remote-path, and static-asset base-path issues during deployment.

## Interview discussion points

- **Why build before deployment?** Vite bundles and optimizes the frontend into static files that a web server can serve efficiently; the EC2 host does not need to run the Vite development server.
- **What does Nginx do here?** It accepts HTTP requests and returns the built HTML, JavaScript, CSS, and static assets from its document root.
- **Why use a security group?** It controls inbound network traffic to the EC2 instance. SSH was restricted to a single administrator IP, while HTTP was opened for public visitors.
- **Why `chmod 400`?** SSH refuses to use a private key that is readable by other users; this gives the owner read access only.
- **What does a public subnet mean in this setup?** The subnet's route table had a default route to an Internet Gateway, and the EC2 instance had a public IPv4 address. The security group also had to allow the required traffic.
- **Is the application state shared across users?** No. Tasks are stored in browser `localStorage`, so they are local to the browser/device; this deployment has no backend database.
- **Was this Infrastructure as Code?** No. The EC2 and network configuration was done manually in the AWS console, and the server was configured through SSH. Terraform was not used.
