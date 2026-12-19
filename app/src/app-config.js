const Config = {
    files: {
        imgMaxSize: {
            small: 1024 * (1 * 1024),
            large: 1024 * (4 * 1024)

        }

    },
    stripe: {
        tax_percent: 20,
    },
    steps: [10,25,50,100,200,500],
    support_email: "support@kapflow.fr"

};

export default Config;