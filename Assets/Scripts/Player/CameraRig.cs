using UnityEngine;

namespace MusicSim.Player
{
    /// <summary>Third-person orbit camera with wall collision, plus first-person toggle (V). Attach to the Main Camera.</summary>
    public class CameraRig : MonoBehaviour
    {
        public Transform target;
        public Vector3 pivotOffset = new Vector3(0, 1.6f, 0);
        public float distance = 4.5f, minDistance = 1.2f, maxDistance = 8f;
        public float sensitivity = 2.2f, minPitch = -25f, maxPitch = 70f;
        public LayerMask collisionMask = ~0;
        public bool firstPerson;

        float yaw, pitch = 15f, currentDist;
        bool cursorFreed;

        void Start()
        {
            currentDist = distance;
            LockCursor(true);
        }

        void Update()
        {
            if (Input.GetKeyDown(KeyCode.V)) firstPerson = !firstPerson;
            // Esc frees the cursor (for the editor); clicking the game view recaptures it
            if (Input.GetKeyDown(KeyCode.Escape)) cursorFreed = true;
            if (cursorFreed && Input.GetMouseButtonDown(0) && !ThirdPersonController.InputLocked) cursorFreed = false;

            // cursor is always free while a menu is open
            LockCursor(!cursorFreed && !ThirdPersonController.InputLocked);
        }

        void LateUpdate()
        {
            if (!target) return;
            if (!ThirdPersonController.InputLocked && Cursor.lockState == CursorLockMode.Locked)
            {
                yaw += Input.GetAxis("Mouse X") * sensitivity;
                pitch = Mathf.Clamp(pitch - Input.GetAxis("Mouse Y") * sensitivity, minPitch, maxPitch);
                distance = Mathf.Clamp(distance - Input.mouseScrollDelta.y * 0.5f, minDistance, maxDistance);
            }

            var rot = Quaternion.Euler(pitch, yaw, 0);
            Vector3 pivot = target.position + pivotOffset;

            if (firstPerson)
            {
                transform.SetPositionAndRotation(pivot + Vector3.up * 0.1f, rot);
                return;
            }

            float desired = distance;
            if (Physics.SphereCast(pivot, 0.25f, rot * Vector3.back, out var hit, distance, collisionMask, QueryTriggerInteraction.Ignore)
                && !hit.transform.IsChildOf(target))
                desired = Mathf.Max(minDistance * 0.5f, hit.distance - 0.1f);

            currentDist = Mathf.Lerp(currentDist, desired, 12f * Time.deltaTime);
            transform.SetPositionAndRotation(pivot + rot * Vector3.back * currentDist, rot);
        }

        static void LockCursor(bool locked)
        {
            Cursor.lockState = locked ? CursorLockMode.Locked : CursorLockMode.None;
            Cursor.visible = !locked;
        }
    }
}
