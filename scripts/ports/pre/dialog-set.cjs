module.exports = (cut, VUE, edit) => {
  cut('DialogButton({ tone, ...props }', 'DialogButton({ tone, children, ...props }');
  cut('data-tone={tone} {...props} /></>', 'data-tone={tone} {...props}>{children}</button></>');
  cut('onConfirm, phrase, action = "Delete", cancel = "Cancel", children, ...props\n', 'open, onClose, title, sticky, onConfirm, phrase, action = "Delete", cancel = "Cancel", children,\n');
  cut('<Dialog sticky={Boolean(phrase)} {...props}>', '<Dialog open={open} onClose={onClose} title={title} sticky={sticky || Boolean(phrase)}>');
  cut('onCancel={props.onClose} onConfirm={() => { onConfirm(); props.onClose(); }}', 'onCancel={onClose} onConfirm={() => { onConfirm(); onClose(); }}');
};
