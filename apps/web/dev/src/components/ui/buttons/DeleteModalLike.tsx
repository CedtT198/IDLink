interface DeleteModalProps {
    modalId: string;
    textButton: string;
    subject: string;
    name: string;
    isPending: boolean;
    onConfirm: () => void;
}

export default function DeleteModalLike(prop: DeleteModalProps) {
    return(
        <>
            <button type="button" className="btn text-danger" data-bs-toggle="modal" data-bs-target={`#${prop.modalId}`}>
                <i className="bx bx-trash" />
                {/* <div>{prop.textButton}</div> */}
            </button>

            {/* Modal */}
            <div className="modal fade text-start" id={prop.modalId} tabIndex={1} aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                        <div className="modal-header mb-3">
                            <div>
                                <h5 className="modal-title mb-0" id="modalCenterTitle">{prop.textButton} {prop.subject}</h5>
                                <p className="text-muted mb-0">Are you sure you want to {prop.textButton.toLowerCase()} this {prop.subject} '{prop.name}'` ?</p>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-dark" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" className="btn btn-danger" data-bs-dismiss="modal" disabled={prop.isPending} onClick={prop.onConfirm}>
                                {prop.isPending ? "Deleting..." : "Proceed"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}