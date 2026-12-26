import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import {login} from '../../../lib/account'
export const options={
 session:{strategy:'jwt',maxAge:1800},
 providers:[Credentials({credentials:{email:{},password:{}},authorize:login})],
 callbacks:{async session({session,token}){session.user.id=token.sub;return session}},
 pages:{signIn:'/'}
}
export default NextAuth(options)