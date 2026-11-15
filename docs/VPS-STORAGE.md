# Persistent VPS file storage

The application stores user-uploaded files outside the Next.js release directory. Existing public URLs remain unchanged:

- `/uploads/notifications/...`
- `/uploads/teacher-photos/...`
- `/uploads/blogger-photos/...`

The Next.js route at `src/app/uploads/[...path]/route.ts` serves these files from the persistent storage directory.

## Configure the VPS

Create a directory owned by the account that runs the Next.js process:

```bash
sudo mkdir -p /var/lib/kcmsc/storage/uploads
sudo chown -R kcmsc:kcmsc /var/lib/kcmsc/storage
sudo chmod 750 /var/lib/kcmsc/storage
```

Set this environment variable in the production process environment (PM2 ecosystem file or systemd service):

```env
KCMSC_STORAGE_DIR=/var/lib/kcmsc/storage
```

`KCMSC_STORAGE_DIR` must be an absolute path. If omitted, local development uses `<project>/storage`.

Keep this directory outside the Git checkout and outside the deployment/release directory. Do not delete it during deployments. Back up the entire directory, including `uploads` and any other application data stored there.

## Migrate existing uploads

1. Extract the supplied `KCMSC-runtime-uploads-backup.zip` into the project directory with overwrite disabled, preserving its `public/uploads/...` structure. For example: `unzip -n KCMSC-runtime-uploads-backup.zip -d .`. This protects any existing `storage/admissions` files.
2. Set `KCMSC_STORAGE_DIR` to the production storage directory.
3. From the project root, run:

   ```bash
   npm run storage:migrate-legacy
   ```

The script copies files from `public/uploads` into `<KCMSC_STORAGE_DIR>/uploads`, preserves subdirectories and filenames, and never overwrites an existing destination file. It does not delete the source files. Run it again safely if needed.

4. Verify files under `/var/lib/kcmsc/storage/uploads/notifications`, then deploy the application.
5. Test existing notice image URLs and upload/delete flows for notices, teacher photos and blogger photos.

## Operational notes

- Uploaded file contents are stored on the VPS disk; Neon stores the existing application records and file URLs.
- The public URL path is preserved, so records containing `/uploads/...` do not need a database migration.
- Only JPG, JPEG, PNG and WebP files are served by the upload route. The route does not expose directory listings.
- Configure automated off-server backups for `/var/lib/kcmsc/storage`. A VPS disk is persistent across deployments, not a backup strategy.
- Existing Vercel Blob notice URLs remain recognized for compatibility and can still be deleted through the current notice cleanup action. New notice uploads are saved locally.
