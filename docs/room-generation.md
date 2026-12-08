# Room image editing

Set the server-side GEMINI_API_KEY and, if needed, override GEMINI_IMAGE_MODEL with an image-editing model enabled for the project. The default is gemini-3.1-flash-image. See the [Gemini image editing docs](https://ai.google.dev/gemini-api/docs/image-generation).

If all three AI_GATEWAY_API_KEY, AI_GATEWAY_ENDPOINT, and AI_GATEWAY_MODEL values are explicitly set, RoomAI uses that image-to-image gateway instead. Use only a trusted gateway and a model that accepts reference images; remove the gateway configuration to use Gemini. Do not expose provider keys to the browser. Both paths send the uploaded reference photo and the user's instructions to the configured provider.

Use staging with non-sensitive JPEG, PNG, and WebP fixtures. Compare a narrow edit (for example, repaint a wall but keep the sofa), a style restyle, and a room with prominent doors/windows. Verify the edit matches the request and keeps the room geometry. Simulate a provider error, and verify the user receives an error rather than an unchanged input image. Also verify credit restoration in the database. A mocked provider test does not verify image quality, staging credentials, or billing.

Run the offline provider contract test with Node 24:

    node --test tests/room-generation.test.mjs
