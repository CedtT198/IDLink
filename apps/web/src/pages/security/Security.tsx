
interface Item {
    icon: string;
    alt: string;
    label: string;
    description: string;
}

const list: Item[] = [
    {
        icon: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/google_authenticator.png',
        alt: 'Google authenticator logo',
        label: 'One time password',
        description: 'Lorem ipsum, dolor sit amet consectetur adipisicing elit. Molestiae facere, nostrum consectetur provident expedita hic architecto, esse ratione doloremque non rerum, ipsum tempore cupiditate laborum! Necessitatibus hic deleniti dolorem saepe!'
    },
    {
        icon: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/email.png',
        alt: 'Email picture',
        label: 'Email',
        description: 'Lorem ipsum, dolor sit amet consectetur adipisicing elit. Molestiae facere, nostrum consectetur provident expedita hic architecto, esse ratione doloremque non rerum, ipsum tempore cupiditate laborum! Necessitatibus hic deleniti dolorem saepe!'
    },
    {
        icon: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/phone.png',
        alt: 'Smartphone picture',
        label: 'Phone message',
        description: 'Lorem ipsum, dolor sit amet consectetur adipisicing elit. Molestiae facere, nostrum consectetur provident expedita hic architecto, esse ratione doloremque non rerum, ipsum tempore cupiditate laborum! Necessitatibus hic deleniti dolorem saepe!'
    }
];

export function Security() {
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Multi-factor Authentication</h1>
                </div>
            </div>
            <p className="text-muted">Multi-factor Authentication works by requiring additional factors during the login process to prevent unauthorized access.</p>
            <hr />
            {/* List */}
            <div>
                <div className="">
                    {list.map((item, index) => {
                        return(
                            <div className="d-xl-flex border p-3 rounded-3" key={index}>
                                <div className="flex-shrink-0">
                                    <img src={item.icon} alt={item.alt} className="me-3" height="30" />
                                </div>
                                <div className="flex-grow-1 row">
                                    <div className="col-9 mb-sm-0 mb-2">
                                        <h6 className="mb-0">{item.label}</h6>
                                        <small className="text-muted">{item.description}</small>
                                    </div>
                                    <div className="col-3 text-end">
                                        <div className="form-check form-switch">
                                            <input className="form-check-input float-end" type="checkbox" role="switch" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </>
    )
}