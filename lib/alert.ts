import Swal from "sweetalert2";

const warna = { confirmButtonColor: "#fb7185", cancelButtonColor: "#8b5cf6" };

export const alertError = (text: string) =>
  Swal.fire({ icon: "error", title: "Oops...", text, confirmButtonText: "OK", ...warna });

export const alertInfo = (title: string, text: string) =>
  Swal.fire({ icon: "info", title, text, confirmButtonText: "OK", ...warna });

export const confirmDialog = async (title: string, text: string, confirmButtonText: string) =>
  (
    await Swal.fire({
      icon: "question",
      title,
      text,
      showCancelButton: true,
      confirmButtonText,
      cancelButtonText: "Kembali",
      reverseButtons: true,
      ...warna,
    })
  ).isConfirmed;
