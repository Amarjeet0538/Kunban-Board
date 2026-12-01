export const getUser = () => {
	try {
		return JSON.parse(localStorage.getItem("user"));
	} catch {
		return null;
	}
};

export const getToken = () => localStorage.getItem("token") || getUser()?.token;

export const saveLogin = (user) => {
	localStorage.setItem("user", JSON.stringify(user));
	localStorage.setItem("token", user.token);
};

export const logout = () => {
	localStorage.removeItem("user");
	localStorage.removeItem("token");
};
