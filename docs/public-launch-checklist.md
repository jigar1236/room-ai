# RoomAI public launch checklist

Do not treat a working preview or an open pull request as production sign-off.

- **Room-photo privacy:** Move originals and outputs to private object storage, serve them through authenticated owner-checked URLs, and verify users cannot read one another's photos. Migrate existing public objects and revoke/delete their old URLs. Establish and disclose retention, AI-provider handling, and deletion that covers the original and outputs. Do not upload personal or identifying photos to staging.
- **Image quality:** Run the generation smoke test with a configured staging provider, representative JPEG/PNG/WebP room photos, and varied prompts. Verify that specific requests are honored, the original room geometry is preserved, and errors do not consume credits. Validate realistic phone-photo sizes against the actual hosting upload limit.
- **Billing:** Keep checkout closed until trusted prices and plans, order creation, payment capture, subscription renewal idempotency, and retries pass Razorpay test-mode and PostgreSQL integration checks. Verify repeated and out-of-order events never grant duplicate credits.
- **Account and operations:** Verify email/password and OAuth sign-in, account recovery, secure configuration, rate limiting, monitoring, and the production build. Treat test data and credentials separately from production.
