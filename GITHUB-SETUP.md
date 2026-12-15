# Upload this repository to lsvekis

Suggested repository name: **advanced-canvas-arcade**

The intended address will be https://github.com/lsvekis/advanced-canvas-arcade after you create it. This delivery prepares the downloadable repository; it does not create or publish a repository in your GitHub account.

## Recommended: GitHub Desktop

1. Download and unzip the repository ZIP. Keep the extracted folder named `advanced-canvas-arcade`.
2. Sign into GitHub Desktop with the **lsvekis** account.
3. Choose **File > New repository**. Name it `advanced-canvas-arcade`. Choose a parent directory that does not already contain the extracted folder. Leave README, license and ignore templates unselected so they do not replace supplied files.
4. Copy the contents of the extracted folder into the new repository's local folder. Include `projects`, `assets`, `tests`, documentation, `downloads` and `.github`. Do not nest everything inside another `advanced-canvas-arcade` subfolder.
5. In GitHub Desktop, inspect the Changes list. Use summary **Add 50 advanced Canvas games and interactive workshop** and click **Commit to main**.
6. Click **Publish repository**. Confirm owner **lsvekis** and name **advanced-canvas-arcade**. Choose public or private according to your preference, then publish.
7. Open the resulting repository. The README, projects and workshop should be at its root.

## Terminal alternative

Create an empty repository on GitHub under lsvekis named advanced-canvas-arcade. Do not initialize it with another README. Then run from the extracted source folder:

```sh
git init -b main
git add .
git commit -m "Add 50 advanced Canvas games and interactive workshop"
git remote add origin https://github.com/lsvekis/advanced-canvas-arcade.git
git push -u origin main
```

GitHub's normal authentication applies. Never place a token in these source files. If that name already exists, choose another name and update the remote address. Do not overwrite an existing repository unintentionally.

## Optional Pages demo

After publishing, open repository **Settings > Pages**. Select **Deploy from a branch**, **main**, **/(root)**, then Save. A static workshop can run there. Main-site navigation still points to discoveryvip.com when hosted on DiscoveryVIP; for a Pages demo, update the header's root navigation links to absolute https://discoveryvip.com/ URLs if desired. Canonical metadata intentionally identifies the DiscoveryVIP guide.

The repository includes a GitHub Actions workflow that runs the source syntax and package integrity checks. Run the complete browser runner separately for actual gameplay.
