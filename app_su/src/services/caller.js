
import config from "../../cockpit.config";
import { localStorageGetItem } from "./localStorage";

const CallerService = () => {

    let req = { baseUrl: `${config.api_url}/api/`, token: localStorageGetItem("token_su") }
    const post = (url, data) => {
        if (!req.retry) {
            req.initialUrl = url
            req.data = data
            req.method = "post"
        }

        return fetch(req.baseUrl + url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${req.token}`,
            },
            body: JSON.stringify(data)
        }).then((res) => {
            if (!res.ok) {
                if (res.status === 401 && !req.retry) {
                    return retry()
                }
                const response = res;
                return res.json().then((res) => Promise.reject({ ...res, response: response }))
            }
            return res.json();

        });
    }

    const get = (url, options) => {
        if (!req.retry) {
            req.initialUrl = url
            req.method = "get"
        }

        let customHeader = {}
        if (options?.headers) {
            req.headers = options.headers
            customHeader = options.headers
        }

        const headers = {
            ...customHeader,
            "Content-Type": "application/json",
            "Authorization": `Bearer ${req.token}`,
        }

        return fetch(req.baseUrl + url, {
            headers: headers
        }).then((res) => {
            if (!res.ok) {
                if (res.status === 401 && !req.retry) {
                    return retry()
                }
                const response = res;
                return res.json().then((res) => Promise.reject({ ...res, response: response }))
            }
            return res.json();

        });

    }
    const postFormData = (url, data) => {
        if (!req.retry) {
            req.initialUrl = url
            req.data = data
            req.method = "post"
        }
        return fetch(req.baseUrl + url, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${req.token}`,
            },
            body: data
        }).then((res) => {
            if (!res.ok) {
                if (res.status === 401 && !req.retry) {
                    return retry()
                }
                const response = res;
                return res.json().then((res) => Promise.reject({ ...res, response: response }))
            }
            return res.json();

        });
    }


    const put = (url, data) => {
        if (!req.retry) {
            req.initialUrl = url
            req.data = data
            req.method = "put"
        }


        return fetch(req.baseUrl + url, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${req.token}`,
            },
            body: JSON.stringify(data)
        }).then((res) => {
            if (!res.ok) {
                if (res.status === 401 && !req.retry) {
                    return retry()
                }
                const response = res;
                return res.json().then((res) => Promise.reject({ ...res, response: response }))
            }
            return res.json();

        });
    }

    const putFormData = (url, data) => {

        if (!req.retry) {
            req.initialUrl = url
            req.data = data
            req.method = "put"
        }

        return fetch(req.baseUrl + url, {
            method: "PUT",
            headers: {
                "Authorization": `Bearer ${req.token}`,
            },
            body: data
        }).then((res) => {
            if (!res.ok) {
                if (res.status === 401 && !req.retry) {
                    return retry()
                }
                const response = res;
                return res.json().then((res) => Promise.reject({ ...res, response: response }))
            }
            return res.json();

        });
    }

    const fetchDelete = (url) => {

        if (!req.retry) {
            req.initialUrl = url
            req.method = "delete"
        }

        return fetch(req.baseUrl + url, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${req.token}`,
            },
        }).then((res) => {
            if (!res.ok) {
                if (res.status === 401 && !req.retry) {
                    return retry()
                }
                const response = res;
                return res.json().then((res) => Promise.reject({ ...res, response: response }))
            }
            return res.json();

        });

    }


    const retry = () => {

        const refreshToken = localStorageGetItem("refreshToken_su")
        req.retry = true;
        req.token = refreshToken

        return get('auth/refreshToken')
            .then((res) => {
                req.token = res.token
                if (req.method === "post")
                    return post(req.initialUrl, req.data)
                if (req.method === "get")
                    return get(req.initialUrl, req?.options)
                if (req.method === "put")
                    return put(req.initialUrl, req.data)
                if (req.method === "delete")
                    return fetchDelete(req.initialUrl)
            }
            )
    }


    return { Caller: { post, get, put, postFormData, fetchDelete, putFormData } }

};

export default CallerService;

