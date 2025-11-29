import {registerService, loginService, forgotPasswordService, resetPasswordService} from "../services/authService.js";

export const register = async (req, res) => {
    const result = await registerService(req.body);
    res.json(result);
};

export const login = async (req, res) => {
    try {
        const result = await loginService(req.body);
        res.json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};


export const forgotPasswordController = async (req, res) => {
    try {
        const { email } = req.body;
        const result = await forgotPasswordService(email);
        res.json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const resetPasswordController = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        const result = await resetPasswordService(token, password);
        res.json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
