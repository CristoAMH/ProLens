import type { IAuthRepository } from "../domain/ports/IAuthRepository";
import type { Result } from "@/shared/types/Result";

export class LoginUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(email: string, password: string): Promise<Result<void>> {
    if (!email || !password) {
      return { success: false, error: "Email and password are required" };
    }
    return this.authRepository.signIn(email, password);
  }
}

export class SignUpUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(email: string, password: string, username: string): Promise<Result<void>> {
    if (!email || !password || !username) {
      return { success: false, error: "All fields are required" };
    }
    return this.authRepository.signUp(email, password, username);
  }
}

export class SignOutUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(): Promise<Result<void>> {
    return this.authRepository.signOut();
  }
}
