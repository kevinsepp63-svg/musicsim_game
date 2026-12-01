using UnityEngine;

namespace MusicSim.Player
{
    /// <summary>WASD movement relative to the camera, Shift to sprint, Space to jump. Uses the legacy Input Manager.</summary>
    [RequireComponent(typeof(CharacterController))]
    public class ThirdPersonController : MonoBehaviour
    {
        public Transform cameraTransform;
        public float walkSpeed = 3.5f, sprintSpeed = 6f, turnSmoothTime = 0.1f, jumpHeight = 1.1f, gravity = -20f;

        /// <summary>Set true while a menu is open so the player does not move.</summary>
        public static bool InputLocked;

        CharacterController cc;
        float turnVelocity, verticalVelocity;

        void Awake() { cc = GetComponent<CharacterController>(); }

        void Update()
        {
            Vector3 move = Vector3.zero;
            if (!InputLocked)
            {
                var input = new Vector3(Input.GetAxisRaw("Horizontal"), 0, Input.GetAxisRaw("Vertical")).normalized;
                if (input.sqrMagnitude > 0.01f)
                {
                    float target = Mathf.Atan2(input.x, input.z) * Mathf.Rad2Deg + (cameraTransform ? cameraTransform.eulerAngles.y : 0f);
                    float angle = Mathf.SmoothDampAngle(transform.eulerAngles.y, target, ref turnVelocity, turnSmoothTime);
                    transform.rotation = Quaternion.Euler(0, angle, 0);
                    float speed = Input.GetKey(KeyCode.LeftShift) ? sprintSpeed : walkSpeed;
                    move = Quaternion.Euler(0, target, 0) * Vector3.forward * speed;
                }
            }

            if (cc.isGrounded && verticalVelocity < 0) verticalVelocity = -2f;
            if (!InputLocked && cc.isGrounded && Input.GetButtonDown("Jump")) verticalVelocity = Mathf.Sqrt(jumpHeight * -2f * gravity);
            verticalVelocity += gravity * Time.deltaTime;
            move.y = verticalVelocity;
            cc.Move(move * Time.deltaTime);
        }
    }
}
