
import { localStorageGetItem } from "./localStorage";

const CallerService = () => {

    let req = { baseUrl: `${process.env.NEXT_PUBLIC_API_URL}/api/`, token: localStorageGetItem("token") }
    const accountId = localStorageGetItem("accountId")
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
                "accountid": accountId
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
            "accountid": accountId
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
                "accountid": accountId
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
                "accountid": accountId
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
                "accountid": accountId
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
                "accountid": accountId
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

        if(req.baseUrl === "auth/login") return;

        const refreshToken = localStorageGetItem("refreshToken")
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

