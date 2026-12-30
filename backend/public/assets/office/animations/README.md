# Animation Notes

Avatar animations (IDLE, WALKING, WORKING, RESEARCHING, COMMUNICATING, MEETING, WAITING, COMPLETED, ERROR, OFFLINE) are procedurally generated in `office/avatars/AvatarFactory.js` from the backend `animation_state` / `status` fields. No external animation packs are required.

If custom GLTF animations are added later, place `.glb` files in `assets/models/` and map clip names to the states above in `GLBLoader.js`.
