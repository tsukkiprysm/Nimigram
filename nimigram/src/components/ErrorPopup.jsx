function ErrorPopup({ error, onClose }) {
    if (!error) return null;

    return (
        <div
            key={error.id}
            className={"error-popup"}
            onAnimationEnd={onClose}
        >
            <p>{error.message}</p>
        </div>
    );
}

export default ErrorPopup;