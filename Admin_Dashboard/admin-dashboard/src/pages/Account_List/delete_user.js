import axios from "axios";
import host from "../../context/config";
import Swal from "sweetalert2";

// Delete user with SweetAlert2 confirmation
export const handleDelete = async (id, setUsers) => {
    const confirm = await Swal.fire({
        title: "Are you sure?",
        text: "This will permanently terminate the user.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, terminate!",
        cancelButtonText: "Cancel"
    });

    if (confirm.isConfirmed) {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${host}/api/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // setUsers((prevUsers) => prevUsers.filter((user) => user.user_id !== id));

            Swal.fire({
                title: "Terminated!",
                text: "The user has been terminated successfully.",
                icon: "success",
                confirmButtonColor: "#28a745"
            }).then((result) => {
                if (result.isConfirmed) {
                    // Reload the page
                    window.location.reload();
                }
            });

        } catch (error) {
            console.error("Error deleting user:", error);
            Swal.fire({
                title: "Error!",
                text: "Failed to terminate the user.",
                icon: "error",
                confirmButtonColor: "#d33"
            });
        }
    }
};
