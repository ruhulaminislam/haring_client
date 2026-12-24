
"use client"
import { authClient } from '@/lib/auth-client'
import Link from 'next/link'
import React from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"

export const Profile = () => {
  const { data: session } = authClient.useSession()
  const user = session?.user
  const handleLogout = async () => {
    await authClient.signOut()
  }
  return (
    <div>
        {user ? (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Avatar>
              (
                <AvatarImage
                  src={user.image || ""}
                  className="grayscale"
                />
              ) 
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
          }
        />
        <DropdownMenuContent className="w-40" align="start">
          <DropdownMenuGroup>
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuItem>
             <Link href={`/dashboard/${user?.role}`}>Dashboard</Link>
             
            </DropdownMenuItem>
    
            <DropdownMenuItem onClick={handleLogout}>
              Log out
            
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      ) : (
        <Link className="btn" href="/login">
          Login
        </Link>
      )}
    </div>
  )
}
