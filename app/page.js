"use client";

import { useState } from "react";

import WeatherAppClient from "@/components/WeatherAppClient";
import { loginUser, registerUser } from "@/lib/address";

export default function Home() {
  const [currentUser, setCurrentUser] = useState("");
  const [login, setLogin] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");
    const result = await loginUser(email, password);

    if (result.user) {
      setCurrentUser(result.user);
      setLogin(true);
    } else {
      console.error("Login failed:", result.error);
    }
  };

  const handleLogout = () => {
    setCurrentUser("");
    setLogin(false);
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = formData.get("email");
    const password = formData.get("password");
    const name = formData.get("name");
    const result = await registerUser(email, password, name);

    if (result.user?.id ?? result.user ?? result.name) {
      form?.reset();
      alert("登録しました");
    } else {
      console.error("Register failed:", result?.error || "登録に失敗しました");
    }
  };

  if (!login) {
    return (
      <div>
        <p>ログイン</p>
        <div>
          <form onSubmit={handleLogin}>
            <label>
              メールアドレス:
              <input type="email" name="email" required />
            </label>
            <label>
              パスワード:
              <input type="password" name="password" required />
            </label>
            <button type="submit">ログイン</button>
          </form>
        </div>
        <div>
          <form onSubmit={handleRegister}>
            <label>
              ネーム:
              <input type="text" name="name" required />
            </label>
            <label>
              メールアドレス:
              <input type="email" name="email" required />
            </label>
            <label>
              パスワード:
              <input type="password" name="password" required />
            </label>
            <button type="submit">登録</button>
          </form>
        </div>
      </div>
    );
  } else {
    return (
      <main className="container">
        <p>{currentUser.name}</p>
        <h1>Weatherアプリ</h1>
        <button onClick={handleLogout}>ログアウト</button>
        <WeatherAppClient user={currentUser} />
      </main>
    );
  }
}