"use client";

import { type FormEvent, useState } from "react";
import { ArrowRight, KeyRound, Loader2 } from "lucide-react";

import { authClient } from "@/lib/auth-client";

type LoginFormProps = {
	callbackURL?: string;
};

/** 把用户名转换为虚拟邮箱，避免 better-auth 邮箱格式校验 */
function toFakeEmail(username: string): string {
	const clean = username.trim().toLowerCase().replace(/\s+/g, "_");
	return `${clean}@local.local`;
}

/**
 * 登录表单：杂志订阅栏式排版 —— 编号小字标签、下划线输入框、
 * 整行墨色按钮。逻辑与原来完全一致，只换版式。
 */
export function LoginForm({ callbackURL = "/" }: LoginFormProps) {
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [isPending, setIsPending] = useState(false);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError(null);
		setIsPending(true);

		const email = toFakeEmail(username);

		const response = await authClient.signIn.email({
			email,
			password,
			callbackURL,
			rememberMe: true,
		});

		if (response.error) {
			const msg = response.error.message ?? "";
			if (msg.toLowerCase().includes("invalid credentials") || msg.toLowerCase().includes("not found")) {
				setError("用户名或密码错误，请重试。");
			} else {
				setError(msg || "登录失败，请稍后重试。");
			}
			setIsPending(false);
			return;
		}

		window.location.href = callbackURL;
	};

	const inputClass =
		"h-12 w-full border-0 border-b-2 border-foreground/25 bg-transparent px-0 font-serif text-lg tracking-wide outline-none transition-colors duration-300 placeholder:font-sans placeholder:text-sm placeholder:text-muted-foreground/50 focus:border-rose dark:border-paper/30";

	return (
		<div>
			<form className="space-y-9" onSubmit={handleSubmit}>
				<div>
					<label
						className="flex items-baseline gap-3 text-micro font-semibold tracking-[0.4em] uppercase"
						htmlFor="username"
					>
						<span className="font-mono font-normal tracking-normal text-rose">
							01
						</span>
						用户名
						<span className="font-normal tracking-[0.3em] text-muted-foreground">
							Username
						</span>
					</label>
					<input
						autoComplete="username"
						className={inputClass}
						id="username"
						onChange={(e) => setUsername(e.target.value)}
						placeholder="输入用户名"
						required
						type="text"
						value={username}
					/>
				</div>

				<div>
					<label
						className="flex items-baseline gap-3 text-micro font-semibold tracking-[0.4em] uppercase"
						htmlFor="password"
					>
						<span className="font-mono font-normal tracking-normal text-rose">
							02
						</span>
						密码
						<span className="font-normal tracking-[0.3em] text-muted-foreground">
							Password
						</span>
					</label>
					<input
						autoComplete="current-password"
						className={inputClass}
						id="password"
						minLength={4}
						onChange={(e) => setPassword(e.target.value)}
						placeholder="输入密码"
						required
						type="password"
						value={password}
					/>
				</div>

				<button
					className="group flex h-13 w-full items-center justify-center gap-3 bg-foreground text-sm tracking-[0.6em] text-background transition-colors duration-500 hover:bg-rose hover:text-white disabled:pointer-events-none disabled:opacity-50"
					disabled={isPending}
					type="submit"
				>
					{isPending ? (
						<Loader2 className="size-4 animate-spin" />
					) : (
						<KeyRound className="size-4" />
					)}
					{isPending ? "登录中…" : "登录"}
					{isPending ? null : (
						<ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
					)}
				</button>
			</form>

			{error ? (
				<p className="mt-6 border-l-2 border-destructive pl-3 text-sm text-destructive animate-in fade-in duration-150">
					{error}
				</p>
			) : null}
		</div>
	);
}
