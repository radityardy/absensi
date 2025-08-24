'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, UserPlus } from 'lucide-react';
import { users as initialUsers } from '@/lib/data';
import type { User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const employeeInitialUsers = initialUsers.filter(u => u.role !== 'admin');

export default function AdminEmployeesPage() {
    const [employeeUsers, setEmployeeUsers] = React.useState<User[]>(employeeInitialUsers);
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [isDeleteAlertOpen, setIsDeleteAlertOpen] = React.useState(false);
    const [userToDelete, setUserToDelete] = React.useState<User | null>(null);
    const [editingUser, setEditingUser] = React.useState<User | null>(null);
    const [formData, setFormData] = React.useState({ id: '', name: '', email: '', role: 'employee' as 'employee' | 'admin', password: '' });
    const { toast } = useToast();
    
    React.useEffect(() => {
        if (editingUser) {
            setFormData({
                id: editingUser.id,
                name: editingUser.name,
                email: editingUser.email,
                role: editingUser.role,
                password: '' // Password should not be pre-filled for security
            });
        } else {
             setFormData({ id: '', name: '', email: '', role: 'employee', password: '' });
        }
    }, [editingUser]);


    const handleOpenDialog = (user: User | null) => {
        setEditingUser(user);
        setIsDialogOpen(true);
    };

    const handleSaveChanges = () => {
        if (!formData.name || !formData.email || (editingUser === null && !formData.password) || !formData.role) {
            toast({
                variant: 'destructive',
                title: 'Failed to Save',
                description: 'All fields (except password when editing) are required.',
            });
            return;
        }

        if (editingUser) {
            // Edit existing user
            setEmployeeUsers(prevUsers => 
                prevUsers.map(user => 
                    user.id === editingUser.id 
                    ? { ...user, name: formData.name, email: formData.email, role: formData.role as 'admin' | 'employee' } 
                    : user
                )
            );
            toast({
                title: 'Employee Updated',
                description: `${formData.name} has been successfully updated.`,
            });
        } else {
            // Add new user
            const newUser: User = {
                id: `u${Date.now()}`,
                name: formData.name,
                email: formData.email,
                role: formData.role as 'admin' | 'employee',
                avatarUrl: `https://placehold.co/100x100.png`,
                position: '',
            };
            setEmployeeUsers(prevUsers => [...prevUsers, newUser]);
            toast({
                title: 'Employee Added',
                description: `${formData.name} has been successfully added.`,
            });
        }

        // Reset form and close dialog
        setIsDialogOpen(false);
        setEditingUser(null);
    };
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({...prev, [id]: value}));
    }
    
    const handleRoleChange = (value: 'admin' | 'employee') => {
        setFormData(prev => ({...prev, role: value}));
    }

    const confirmDelete = () => {
        if (userToDelete) {
            setEmployeeUsers(prevUsers => prevUsers.filter(user => user.id !== userToDelete.id));
            toast({
                title: 'Employee Deleted',
                description: `${userToDelete.name} has been successfully deleted.`,
            });
            setIsDeleteAlertOpen(false);
            setUserToDelete(null);
        }
    };
    
    const openDeleteDialog = (user: User) => {
        setUserToDelete(user);
        setIsDeleteAlertOpen(true);
    }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
            <div>
                <CardTitle>Employee Management</CardTitle>
                <CardDescription>Add, view, and manage your employees.</CardDescription>
            </div>
            <Button onClick={() => handleOpenDialog(null)}>
                <UserPlus className="mr-2 h-4 w-4" /> Add Employee
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{editingUser ? 'Edit Employee' : 'Add New Employee'}</DialogTitle>
                    <DialogDescription>
                        {editingUser ? "Update the employee's details below." : "Fill in the details below to add a new employee."}
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">Name</Label>
                        <Input id="name" value={formData.name} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="email" className="text-right">Email</Label>
                        <Input id="email" type="email" value={formData.email} onChange={handleInputChange} className="col-span-3" />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="role" className="text-right">Role</Label>
                        <Select value={formData.role} onValueChange={handleRoleChange}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="employee">Employee</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="password" className="text-right">Password</Label>
                        <Input id="password" type="password" value={formData.password} onChange={handleInputChange} className="col-span-3" placeholder={editingUser ? "Leave blank to keep current" : ""}/>
                    </div>
                </div>
                <DialogFooter>
                    <Button type="button" onClick={() => setIsDialogOpen(false)} variant="outline">Cancel</Button>
                    <Button type="button" onClick={handleSaveChanges}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

        <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the employee account
                        for {userToDelete?.name}.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employeeUsers.map(user => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={user.avatarUrl} />
                      <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="font-medium">{user.name}</div>
                  </div>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell className="capitalize">{user.role}</TableCell>
                <TableCell className="text-right">
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleOpenDialog(user)}>Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openDeleteDialog(user)} className="text-destructive focus:text-destructive focus:bg-destructive/10">Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
