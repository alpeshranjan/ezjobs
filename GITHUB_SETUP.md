# Uploading to GitHub - Quick Guide

Your repository is ready! Follow these steps to upload it to GitHub:

## Step 1: Create a New Repository on GitHub

1. Go to [GitHub.com](https://github.com) and sign in
2. Click the **"+"** icon in the top right corner
3. Select **"New repository"**
4. Fill in the details:
   - **Repository name**: `resume-uploader-extension` (or any name you prefer)
   - **Description**: "Chrome extension for uploading resumes to a database"
   - **Visibility**: Choose Public or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click **"Create repository"**

## Step 2: Connect Your Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these commands in your terminal:

```bash
# Add the remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/resume-uploader-extension.git

# Push your code to GitHub
git branch -M main
git push -u origin main
```

## Alternative: Using SSH (if you have SSH keys set up)

```bash
git remote add origin git@github.com:YOUR_USERNAME/resume-uploader-extension.git
git branch -M main
git push -u origin main
```

## Step 3: Verify

After pushing, refresh your GitHub repository page. You should see all your files!

## Future Updates

Whenever you make changes to your code:

```bash
git add .
git commit -m "Description of your changes"
git push
```

## Troubleshooting

### If you get authentication errors:
- Make sure you're logged into GitHub
- You may need to use a Personal Access Token instead of password
- Or set up SSH keys for easier authentication

### If the remote already exists:
```bash
git remote set-url origin https://github.com/YOUR_USERNAME/resume-uploader-extension.git
```

