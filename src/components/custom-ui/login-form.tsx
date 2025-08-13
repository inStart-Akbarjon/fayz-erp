import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faLock, faBuilding } from "@fortawesome/free-solid-svg-icons";
import { cn } from "@/lib/utils"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await login(credentials);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError("Неверное имя пользователя или пароль");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Входите в ваш аккаунт</CardTitle>
          <CardDescription>
            Вводите свои учетные данные, чтобы войти в систему.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-6">
                {error && <Alert variant="default | destructive">
              <AlertTitle>Упс!</AlertTitle>
          
              <AlertDescription>
                {error}
              </AlertDescription>
              
            </Alert>}
              <div className="grid gap-3">
                <Label htmlFor="email">Имя</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Вводите имя пользователя"
                  value={credentials.username}
                  onChange={e => setCredentials({ ...credentials, username: e.target.value })}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="grid gap-3">
                <div className="flex items-center">
                  <Label htmlFor="password">Пароль</Label>
                </div>
                <Input 
                  id="password"
                  type="password"
                  placeholder="Введите пароль"
                  value={credentials.password}
                  onChange={e => setCredentials({ ...credentials, password: e.target.value })}
                  required
                  disabled={isLoading} 
                />
              </div>
              <div className="flex flex-col gap-3">
                <Button type="submit"
            disabled={isLoading} className="w-full">
                  {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Вход...
              </div>
            ) : (
              "Войти в систему"
            )}
                </Button>
              </div>
            </div>
            <div className="mt-4 text-center text-sm">
              Нет аккаунта?{" "}
              <a href="#" className="underline underline-offset-4">
                <Link to="/register">Зарегистрируйтесь</Link>
              </a>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
