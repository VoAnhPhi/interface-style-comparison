/** Says a link's detail was removed, without repeating what the link said. */
export function DetailNotice({ onDismiss, place }: { onDismiss: () => void; place: string }) {
  return (
    <div className="detail-notice" role="status">
      <p>This link pointed to a detail this {place} does not have, so it opened the {place} instead.</p>
      <button className="detail-notice-dismiss" onClick={onDismiss} type="button">Dismiss</button>
    </div>
  );
}
