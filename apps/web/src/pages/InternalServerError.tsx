import { ErrorPage } from "./ErrorPage";

export function InternalServerError() {
    return (
        <ErrorPage
            code="500"
            title="Internal Server Error"
            message="Sorry, something went wrong on our end. Please try again later."
        />
    );
}