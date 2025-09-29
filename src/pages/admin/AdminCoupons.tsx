import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/use-toast';
import { Plus, Pencil, Trash2, Tag, Search, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

// Define Zod schema for form validation
const couponSchema = z.object({
  code: z.string().min(3, 'Code must be at least 3 characters'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  discount_type: z.enum(['percentage', 'fixed']),
  discount_value: z.number().min(1, 'Discount must be at least 1'),
  minimum_purchase: z.number().min(0, 'Minimum purchase cannot be negative'),
  valid_from: z.string().min(1, 'Start date is required'),
  valid_to: z.string().min(1, 'End date is required'),
  max_uses: z.number().min(0, 'Max uses cannot be negative'),
  active: z.boolean(),
});

type CouponFormValues = z.infer<typeof couponSchema>;

interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minimumPurchase: number;
  validFrom: string;
  validTo: string;
  maxUses: number;
  usedCount: number;
  active: boolean;
}

const AdminCoupons = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showActiveOnly, setShowActiveOnly] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentCoupon, setCurrentCoupon] = useState<Coupon | null>(null);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize forms with Zod resolver
  const addForm = useForm<CouponFormValues>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      code: '',
      description: '',
      discount_type: 'percentage',
      discount_value: 10,
      minimum_purchase: 0,
      valid_from: '',
      valid_to: '',
      max_uses: 100,
      active: true,
    },
  });

  const editForm = useForm<CouponFormValues>({
    resolver: zodResolver(couponSchema),
  });

  useEffect(() => {
    const fetchCoupons = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:8000/api/v1/coupon/', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch coupons');
        }

        const data = await response.json();
        
        if (Array.isArray(data)) {
          const mappedCoupons = data.map((coupon: any) => ({
            id: coupon.id,
            code: coupon.code,
            description: coupon.description,
            discountType: coupon.discount_type,
            discountValue: coupon.discount_value,
            minimumPurchase: coupon.minimum_purchase,
            validFrom: coupon.valid_from,
            validTo: coupon.valid_to,
            maxUses: coupon.max_uses,
            usedCount: coupon.used_count,
            active: coupon.active,
          }));
          setCoupons(mappedCoupons);
        }
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to load coupons',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
  
    fetchCoupons();
  }, []);

  const filteredCoupons = coupons.filter(coupon => {
    const matchesSearch = coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         coupon.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !showActiveOnly || coupon.active;
    return matchesSearch && matchesStatus;
  });

  const sortedCoupons = [...filteredCoupons].sort((a, b) => {
    if (a.active !== b.active) return a.active ? -1 : 1;
    return a.code.localeCompare(b.code);
  });

  const handleAddCoupon = async (data: CouponFormValues) => {
    setIsSubmitting(true);
    const token = localStorage.getItem('token');

    try {
      const response = await fetch('http://localhost:8000/api/v1/coupon', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: data.code,
          description: data.description,
          discount_type: data.discount_type,
          discount_value: data.discount_value,
          minimum_purchase: data.minimum_purchase,
          valid_from: data.valid_from,
          valid_to: data.valid_to,
          max_uses: data.max_uses,
          active: data.active,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add coupon');
      }

      const newCoupon = await response.json();
      setCoupons(prev => [...prev, {
        id: newCoupon.id,
        code: newCoupon.code,
        description: newCoupon.description,
        discountType: newCoupon.discount_type,
        discountValue: newCoupon.discount_value,
        minimumPurchase: newCoupon.minimum_purchase,
        validFrom: newCoupon.valid_from,
        validTo: newCoupon.valid_to,
        maxUses: newCoupon.max_uses,
        usedCount: newCoupon.used_count,
        active: newCoupon.active,
      }]);

      toast({
        title: 'Success',
        description: `Coupon ${data.code} added successfully`,
      });
      setIsAddDialogOpen(false);
      addForm.reset();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add coupon',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

const handleEditCoupon = async (data: CouponFormValues) => {
  if (!currentCoupon) return;

  const token = localStorage.getItem("token");

  const updatedCoupon = {
    code: data.code,
    description: data.description,
    discount_type: data.discount_type,
    discount_value: data.discount_value,
    minimum_purchase: data.minimum_purchase,
    valid_from: data.valid_from,
    valid_to: data.valid_to,
    max_uses: data.max_uses,
    active: data.active,
  };

  try {
    const response = await fetch(`http://localhost:8000/api/v1/coupon/${currentCoupon.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updatedCoupon),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to update coupon");
    }

    const updated = await response.json();

    setCoupons((prev) =>
      prev.map((coupon) => (coupon.id === updated.id ? updated : coupon))
    );

    toast({
      title: "Coupon Updated",
      description: `Coupon ${updated.code} updated successfully.`,
    });

    setIsEditDialogOpen(false);
    editForm.reset();
  } catch (error: any) {
    toast({
      title: "Error Updating Coupon",
      description: error.message || "There was an error updating the coupon.",
      variant: "destructive",
    });
  }
};


const handleDeleteCoupon = async (couponId: number) => {
  const token = localStorage.getItem("token");

  try {
    const response = await fetch(`http://localhost:8000/api/v1/coupon/${couponId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to delete coupon");
    }

    setCoupons((prev) => prev.filter((coupon) => coupon.id !== couponId));

    toast({
      title: "Coupon Deleted",
      description: `Coupon has been deleted successfully.`,
    });
  } catch (error: any) {
    toast({
      title: "Error Deleting Coupon",
      description: error.message || "There was an error deleting the coupon.",
      variant: "destructive",
    });
  }
};



  const handleToggleCouponStatus = async (coupon: Coupon) => {
    const token = localStorage.getItem('token');
    const newStatus = !coupon.active;

    try {
      const response = await fetch(`http://localhost:8000/api/v1/coupon/${coupon.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ active: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update coupon status');
      }

      setCoupons(prev => prev.map(c => 
        c.id === coupon.id ? { ...c, active: newStatus } : c
      ));

      toast({
        title: newStatus ? 'Coupon Activated' : 'Coupon Deactivated',
        description: `Coupon ${coupon.code} has been ${newStatus ? 'activated' : 'deactivated'}`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update coupon status',
        variant: 'destructive',
      });
    }
  };

  const handleEditClick = (coupon: Coupon) => {
    setCurrentCoupon(coupon);
    editForm.reset({
      code: coupon.code,
      description: coupon.description,
      discount_type: coupon.discountType,
      discount_value: coupon.discountValue,
      minimum_purchase: coupon.minimumPurchase,
      valid_from: coupon.validFrom,
      valid_to: coupon.validTo,
      max_uses: coupon.maxUses,
      active: coupon.active,
    });
    setIsEditDialogOpen(true);
  };

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Coupon Management</h1>
        <p className="text-gray-600">Create and manage discount coupons</p>
      </div>

      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <form className="flex-1 flex gap-2">
                <Input
                  placeholder="Search coupons..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-sm"
                />
                <Button type="button" variant="outline">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </form>

              <div className="flex items-center space-x-2">
                <Switch
                  id="active-only"
                  checked={showActiveOnly}
                  onCheckedChange={setShowActiveOnly}
                />
                <label
                  htmlFor="active-only"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Show active only
                </label>
              </div>
            </div>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Coupon
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Add new coupon</DialogTitle>
                  <DialogDescription>
                    Create a new discount coupon for your customers.
                  </DialogDescription>
                </DialogHeader>

                <Form {...addForm}>
                  <form onSubmit={addForm.handleSubmit(handleAddCoupon)} className="space-y-4 pt-4">
                    <FormField
                      control={addForm.control}
                      name="code"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Coupon Code *</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. SUMMER2023" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={addForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description *</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Summer discount" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={addForm.control}
                        name="discount_type"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Discount Type *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="percentage">Percentage</SelectItem>
                                <SelectItem value="fixed">Fixed Amount</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={addForm.control}
                        name="discount_value"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Discount Value *</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="e.g. 20"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={addForm.control}
                        name="minimum_purchase"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Minimum Purchase</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="0"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={addForm.control}
                        name="max_uses"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Max Uses</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="100"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={addForm.control}
                        name="valid_from"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Valid From *</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={addForm.control}
                        name="valid_to"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Valid To *</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={addForm.control}
                      name="active"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Active</FormLabel>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <DialogFooter>
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          'Save Coupon'
                        )}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Edit Coupon Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Coupon</DialogTitle>
            <DialogDescription>
              Modify the coupon details below.
            </DialogDescription>
          </DialogHeader>

          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleEditCoupon)} className="space-y-4 pt-4">
              <FormField
                control={editForm.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Coupon Code *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. SUMMER2023" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Summer discount" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="discount_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Discount Type *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="percentage">Percentage</SelectItem>
                          <SelectItem value="fixed">Fixed Amount</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="discount_value"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Discount Value *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="e.g. 20"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="minimum_purchase"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Minimum Purchase</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="max_uses"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Uses</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="100"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="valid_from"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valid From *</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="valid_to"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valid To *</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={editForm.control}
                name="active"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Active</FormLabel>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Min. Purchase</TableHead>
              <TableHead>Valid Until</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedCoupons.length > 0 ? (
              sortedCoupons.map((coupon) => (
                <TableRow key={coupon.id}>
                  <TableCell className="font-medium">{coupon.code}</TableCell>
                  <TableCell>{coupon.description}</TableCell>
                  <TableCell>
                    {coupon.discountValue} {coupon.discountType === 'percentage' ? '%' : '₹'}
                  </TableCell>
                  <TableCell>
                    {coupon.minimumPurchase > 0 ? `₹${coupon.minimumPurchase}` : 'None'}
                  </TableCell>
                  <TableCell>
                    {new Date(coupon.validTo).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${coupon.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {coupon.active ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => handleEditClick(coupon)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={() => handleDeleteCoupon(coupon.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant={coupon.active ? 'secondary' : 'default'}
                        onClick={() => handleToggleCouponStatus(coupon)}
                      >
                        {coupon.active ? 'Deactivate' : 'Activate'}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  No coupons found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}
    </AdminLayout>
  );
};

export default AdminCoupons;