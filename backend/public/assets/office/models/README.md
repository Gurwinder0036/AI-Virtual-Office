# Custom Employee GLB Models

The virtual office uses procedural articulated 3D avatars by default. To use a custom `.glb` model for an employee:

1. Place the file here (e.g. `avatar-1.glb`) — the build copies this directory to `/assets/office/models/`.
2. Set the employee's `model_url` (or `metadata.model_url`) in the API to `/assets/office/models/avatar-1.glb` (or a same-origin URL).
3. On load, `GLBLoader` fetches the URL and normalizes the model's scale/position to match procedural avatar height (~1.75 units). Any 404 or parse error falls back seamlessly to the procedural avatar.

Recommended: glTF 2.0 binary, Y-up, ~1.7 units tall, feet at y=0, animated or static T/A-pose.
