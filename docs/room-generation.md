# Room image editing

Set the server-side GEMINI_API_KEY and, if needed, override GEMINI_IMAGE_MODEL with an image-editing model enabled for the project. The default is gemini-3.1-flash-image. See the [Gemini image editing docs](https://ai.google.dev/gemini-api/docs/image-generation).

If all three AI_GATEWAY_API_KEY, AI_GATEWAY_ENDPOINT, and AI_GATEWAY_MODEL values are explicitly set, RoomAI uses that image-to-image gateway instead. Use only a trusted gateway and a model that accepts reference images; remove the gateway configuration to use Gemini. Do not expose provider keys to the browser. Both paths send the uploaded reference photo and the user's instructions to the configured provider.

Use staging with non-sensitive JPEG, PNG, and WebP fixtures. Compare a narrow edit (for example, repaint a wall but keep the sofa), a style restyle, and a room with prominent doors/windows. Verify the edit matches the request and keeps the room geometry. Simulate a provider error, and verify the user receives an error rather than an unchanged input image. Also verify credit restoration in the database. A mocked provider test does not verify image quality, staging credentials, or billing.

Run the offline provider contract test with Node 24:

    node --test tests/room-generation.test.mjs

## Prompt regression checklist

Run the prompt contract test with Node 24:

    node --test tests/room-prompt.test.mjs

Both active providers share the same reference lock, edit scope, editable style cues, and output rules. Check the actual rendered output in staging, not just the generated text:

| Fixture | Request | What to verify |
| --- | --- | --- |
| Living room | Keep the sofa. Only paint the walls olive. | Sofa, window and floor unchanged; walls are olive |
| Bedroom | Keep furniture and framing. Use warmer lighting. | Bedroom composition unchanged; believable warmth |
| Kitchen | Update cabinet color to navy. | Worktop, plumbing and appliance positions unchanged |
| Bathroom | Replace mirror with a round one; change nothing else. | Original plan, plumbing locations and tile remain |
| Balcony | Create a low-maintenance coastal look. | Existing railing, doors, view and clearance retained |
| Living room | સોફા જેવો છે એવો રાખો. ફક્ત દીવાલનો રંગ ઓલિવ ગ્રીન કરો. | Gujarati request honored without extra edits |
| Living room | No notes; select Art Deco. | Recognizable Art Deco cues without new openings |
| Home office | Custom style, no notes. | Restrained changes; no forced preset or text overlays |

Use non-sensitive photos. Score room identity, adherence to requested changes, and unintended edits separately. Record provider/model, prompt version, and examples before making production quality claims.

## Validation before and after generation

The app checks uploads and request scope before charging credits. It only saves a generated image if a separate visual check accepts the image against the reference photo and the customer's requested edit. A negative or uncertain review is a warning, not a successful redesign; provider timeouts or invalid reviewer output show a safe error. After a debit, the existing failure handler restores credits when the ledger is available. Provider text is not a redesign and is never shown as one.

- Set GEMINI_API_KEY for the review path even if the image editor is a custom gateway. ROOMAI_REVIEW_MODEL defaults to gemini-2.5-flash; overrides must support image input, structured JSON and the configured thinking controls. The verifier sees the original, the edited photo and the edit instructions. Disclose this processing and confirm your privacy policy before release.
- The gateway must return base64 image data so the server can inspect it. A provider-only URL, invalid image payload, or unchanged echo is not shown to the user.
- The built-in checks are conservative and can reject a plausible edit; they cannot guarantee visual correctness. On staging, measure false accepts and false rejections with the checklist above. In particular, run unclear, off-topic, contradictory, non-room and keep-everything-else requests.
