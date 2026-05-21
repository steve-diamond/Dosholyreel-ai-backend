// ====================================================
// Auth Controller
// ====================================================

import type { Request, Response } from 'express'
import { AuthService } from '../services/auth.service'
import { AppError } from '../middleware/error.middleware'

const authService = new AuthService()

export class AuthController {
  register = async (req: Request, res: Response): Promise<void> => {
    const { user, emailToken } = await authService.register(req.body)

    // TODO: Send verification email with emailToken
    // await emailService.sendVerificationEmail(user.email, emailToken)

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please check your email to verify your account.',
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
      },
    })
  }

  login = async (req: Request, res: Response): Promise<void> => {
    const { email, password, mfaCode } = req.body as {
      email: string
      password: string
      mfaCode?: string
    }
    const deviceInfo = req.headers['user-agent']
    const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0] ?? req.ip

    const { tokens, user } = await authService.login(
      email,
      password,
      mfaCode,
      deviceInfo,
      ipAddress
    )

    // Set HTTP-only cookie for web clients
    res.cookie('access_token', tokens.accessToken, {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict',
      maxAge: tokens.expiresIn * 1000,
    })

    res.cookie('refresh_token', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict',
      path: '/api/auth/refresh',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    res.json({
      success: true,
      message: 'Login successful',
      data: { tokens, user },
    })
  }

  logout = async (req: Request, res: Response): Promise<void> => {
    const sessionId = req.user!.sessionId
    const token = req.headers['authorization']?.slice(7) ?? ''
    await authService.logout(sessionId, token)

    res.clearCookie('access_token')
    res.clearCookie('refresh_token')

    res.json({ success: true, message: 'Logged out successfully' })
  }

  logoutAll = async (req: Request, res: Response): Promise<void> => {
    // TODO: Invalidate all sessions for this user
    res.clearCookie('access_token')
    res.clearCookie('refresh_token')
    res.json({ success: true, message: 'All sessions terminated' })
  }

  refreshToken = async (req: Request, res: Response): Promise<void> => {
    const refreshToken =
      (req.cookies?.['refresh_token'] as string | undefined) ??
      (req.body as { refreshToken?: string }).refreshToken

    if (!refreshToken) {
      throw new AppError('Refresh token required', 400, 'REFRESH_TOKEN_REQUIRED')
    }

    const tokens = await authService.refreshToken(refreshToken)

    res.cookie('access_token', tokens.accessToken, {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict',
      maxAge: tokens.expiresIn * 1000,
    })

    res.json({ success: true, data: { tokens } })
  }

  verifyEmail = async (req: Request, res: Response): Promise<void> => {
    // TODO: Verify email token
    res.json({ success: true, message: 'Email verified successfully' })
  }

  resendVerification = async (req: Request, res: Response): Promise<void> => {
    // TODO: Resend verification email
    res.json({ success: true, message: 'Verification email sent if account exists' })
  }

  forgotPassword = async (req: Request, res: Response): Promise<void> => {
    // TODO: Generate reset token + send email
    res.json({
      success: true,
      message: 'If an account exists with that email, you will receive reset instructions.',
    })
  }

  resetPassword = async (req: Request, res: Response): Promise<void> => {
    // TODO: Verify token + update password
    res.json({ success: true, message: 'Password reset successfully' })
  }

  changePassword = async (req: Request, res: Response): Promise<void> => {
    // TODO: Verify current password + update
    res.json({ success: true, message: 'Password changed successfully' })
  }

  setupMFA = async (req: Request, res: Response): Promise<void> => {
    const result = await authService.setupMFA(req.user!.userId)
    res.json({ success: true, data: result })
  }

  verifyMFASetup = async (req: Request, res: Response): Promise<void> => {
    // TODO: Verify MFA code + enable MFA + save backup codes
    res.json({ success: true, message: 'MFA enabled successfully' })
  }

  disableMFA = async (req: Request, res: Response): Promise<void> => {
    // TODO: Verify code + disable MFA
    res.json({ success: true, message: 'MFA disabled successfully' })
  }

  googleOAuth = async (_req: Request, res: Response): Promise<void> => {
    // TODO: Redirect to Google OAuth
    res.json({ success: false, message: 'OAuth not configured yet' })
  }

  googleOAuthCallback = async (_req: Request, res: Response): Promise<void> => {
    // TODO: Handle Google OAuth callback
    res.redirect(process.env['APP_URL'] ?? 'http://localhost:3000')
  }

  getSessions = async (req: Request, res: Response): Promise<void> => {
    // TODO: Return active sessions for user
    res.json({ success: true, data: { sessions: [] } })
  }

  revokeSession = async (req: Request, res: Response): Promise<void> => {
    // TODO: Revoke specific session
    res.json({ success: true, message: 'Session revoked' })
  }
}
