import { notFound } from 'next/navigation';

// Keep Secure Vault (/info-sec) hidden cleanly on parity with deployed SHOW_SELECTED_WORKS = false
export default function InfoSecIndex() {
  notFound();
}
