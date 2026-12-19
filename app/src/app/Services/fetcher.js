const Fetcher = {
    req: {},
    createInstance: function (url) {
        const instance = Object.create(this);
        instance.baseUrl = url;
        return instance;
    },

    // Methods
    get: function (endpoint = "", options) {
        return this.makeRequest(endpoint, options)
    },

    post: function (endpoint = "", options) {
        return this.makeRequest(endpoint, options, "POST")
    },


    // Make Request
    makeRequest: function (endpoint, options, method) {
        this.req.endpoint = endpoint
        this.req.params = options?.params
        this.req.method = method;
        this.req.body = JSON.stringify(options?.body);
        this.getUrl();
        this.addHeaders();
        return this.execRequest()
    },


    // Make Url
    getUrl: function () {
        this.req.url = new URL(this.baseUrl + this.req.endpoint);
        if (this.req?.params) {
            for (const key in this.req.params) {
                this.req.url.searchParams.append(key, this.req.params[key]);
            }
        }
        this.req.url = this.req.url.toString()

    },
    // Make Request
    addHeaders: function () {
        this.req.headers = new Headers();
        this.req.headers.append("Content-Type", "application/json")
        if (this.req?.options?.headers)
            for (const key in this.req.options.headers) {
                this.req.headers.append(key, this.req.options.headers[key]);
            }
    },

    // Execute
    execRequest: function () {
        return this.interceptors.request.middleware.bind(this)(() =>
            fetch(this.req.url, {
                method: this.req.method,
                headers: this.req.headers,
                body: this.req.body
            })

        )
            .then((res) => {
                return this.interceptors.response.middleware.bind(this)(res, () => {
                    if (!res.ok) {
                        const response = res;
                        return res.json().then((res) => Promise.reject({ ...res, response: response }))
                    }
                    return res.json()
                })

            })
    },

    // Interceptors
    interceptors: {

        // Request interceptor
        request:
        {
            use: () => {
                return
            },
            middleware: function (next) {
                this.interceptors.request.use(this.req)
                return next();
            }

        },

        // Response interceptor
        response:
        {
            use: () => {
                return
            },
            middleware: function (res, next) {
                this.interceptors.response.use(this, res)
                return next();
            }

        },
    },

};

export default Fetcher;
