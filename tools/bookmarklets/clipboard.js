function output(ui, text, label) {
  const field = node(ui.body, 'textarea');
  field.setAttribute('aria-label', label);
  field.readOnly = true;
  field.value = text;
  field.rows = 4;
  async function copy() {
    try {
      await navigator.clipboard.writeText(field.value);
      ui.status.textContent = 'Copied to clipboard.';
    } catch {
      field.focus();
      field.select();
      ui.status.textContent = 'Copy the selected text manually.';
    }
  }
  button(ui.actions, 'Copy', copy);
  return {field, copy};
}
