# Search Engine Verification & IndexNow Guide

## 1. Google Search Console
1. Open [Google Search Console](https://search.google.com/search-console/) and click **Add property**.
2. Choose **URL prefix** and enter:
   ```text
   https://royson.vercel.app/
   ```
3. Choose **HTML tag** verification (or DNS TXT record if using a custom domain).
4. Copy the provided `<meta name="google-site-verification" content="..." />` tag into `<head>` of `index.html`, commit, and deploy.
5. Click **Verify** in Search Console, then open **Sitemaps** and submit:
   ```text
   https://royson.vercel.app/sitemap.xml
   ```

---

## 2. Bing Webmaster Tools
1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters/).
2. You can **Import from Google Search Console** directly once Google is verified, or add `https://royson.vercel.app/` manually.
3. Submit the sitemap URL:
   ```text
   https://royson.vercel.app/sitemap.xml
   ```

---

## 3. IndexNow
IndexNow notifies participating search engines (Bing, Yandex, Naver, Seznam) immediately when canonical URLs are updated. (It is a notification protocol, not a guarantee of indexing.)

- **Public Key File**: [`e89e55b77280038b03214e3d9945cc98.txt`](../e89e55b77280038b03214e3d9945cc98.txt)
- **Public Key URL**: `https://royson.vercel.app/e89e55b77280038b03214e3d9945cc98.txt`
- **Submission Script**: [`scripts/indexnow.mjs`](../scripts/indexnow.mjs)

### Notify After Deploying Updates
```bash
# Submit all canonical URLs from sitemap.xml
npm run indexnow

# Or submit specific canonical URLs
node scripts/indexnow.mjs https://royson.vercel.app/
```
