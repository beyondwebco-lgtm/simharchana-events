# Simharchana Events — Prototype Architecture & Future Integration Notes

## Current Prototype Data Layer

The category-wise Events portfolio (`/events`, `/events/category?slug=...`, `/events/view?slug=...`) and separate Admin Portal (`/admin`) run as a **browser-local prototype**:

- **Contracts / Types:** `src/types/events.ts` (`EventCategory`, `EventItem`, `EventPhoto`, `EventsDataStore`)
- **Demo Seed Content:** `src/data/demoEvents.ts` (clearly labelled demo/illustrative content)
- **Metadata Repository:** `src/lib/eventsRepository.ts` (`localEventsStore` backed by `localStorage`)
- **Image Storage:** `src/lib/imageStore.ts` (backed by browser `IndexedDB` with JPG/PNG/WebP and 5 MB per-file validation)
- **Reactive Hook:** `src/hooks/useEventsData.ts`
- **Image Renderer:** `src/components/ResolvedImage.tsx` (handles both `/images/...` static paths and `idb:<key>` local references)

Changes made in `/admin` persist only inside the current browser and are **not** shared across devices or published to other website visitors.

## Future Production Integration Points

1. **Shared Database (Convex)**
   - Replace `localEventsStore` in `src/lib/eventsRepository.ts` and `useEventsData` in `src/hooks/useEventsData.ts` with Convex schema, queries, and mutations matching the `EventsDataStore` contract.
   - Support `draft` / `published` states, `visible` / `hidden` category visibility, unique slug enforcement, and category deletion protection on the server side.

2. **Permanent Image Storage**
   - Replace `saveImageFile`, `getImageBlob`, and `deleteStoredImage` in `src/lib/imageStore.ts` with Convex File Storage, Cloudflare R2, or S3 uploads returning permanent HTTPS URLs.

3. **Authentication & Authorization (Required Before Production)**
   - Protect `/admin` and all write mutations with real authentication and server-side authorization before launching the admin portal for production use. Do not rely on client-side checks or unauthenticated routes for live data.

4. **Enquiry Form Submission**
   - Set `enquiryEndpoint` in `src/config/site.ts` to a working backend endpoint (or Convex mutation) so online form submissions are persisted and notified.
