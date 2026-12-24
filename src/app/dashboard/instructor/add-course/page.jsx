"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { addCourse } from "@/components/datas/courses";
import { authClient } from "@/lib/auth-client";

export default function AddCoursePage() {
  const { data: session, isPending } = authClient.useSession();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddCourse = async (event) => {
    event.preventDefault();
    setError("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const title = formData.get("title")?.trim();
    const description = formData.get("description")?.trim();
    const category = formData.get("category")?.trim();
    const level = formData.get("level");
    const priceValue = formData.get("price");
    const duration = formData.get("duration")?.trim();
    const thumbnail = formData.get("thumbnail")?.trim();

    if (
      !title ||
      !description ||
      !category ||
      !level ||
      !priceValue ||
      !duration ||
      !thumbnail
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    const instructor = session?.user;

    if (!instructor) {
      setError("Please log in as an instructor to add a course.");
      return;
    }

    const course = {
      title,
      description,
      category,
      level,
      price: Number(priceValue),
      duration,
      thumbnail,
      instructorId: instructor.id,
      instructorName: instructor.name,
      instructorEmail: instructor.email,
    };

    try {
      setIsSubmitting(true);
      const result = await addCourse(course);

      if (result?.success === false) {
        const message = result.message || "Failed to add course.";
        setError(message);
        toast.add({ type: "error", description: message });
        return;
      }

      toast.add({
        type: "success",
        description: "Course added successfully.",
      });
      form.reset();
    } catch (err) {
      const message = err?.message || "Failed to add course.";
      setError(message);
      toast.add({ type: "error", description: message });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isPending) {
    return (
      <div className="text-sm text-muted-foreground">
        Loading instructor information...
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Add Course</h1>
        <p className="text-muted-foreground">
          Please log in as an instructor to add a course.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Add Course</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Fill in the course details below. Instructor information is taken
          automatically from your account.
        </p>
      </div>

      <div className="rounded-2xl bg-card p-6 ring-1 ring-border sm:p-8">
        <form onSubmit={handleAddCourse} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="title">Course Title</Label>
            <Input
              id="title"
              name="title"
              type="text"
              placeholder="e.g. Complete React Course"
              className="h-10"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Course Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Describe what students will learn in this course"
              className="min-h-28"
              required
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                name="category"
                type="text"
                placeholder="e.g. Web Development"
                className="h-10"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="level">Level</Label>
              <NativeSelect
                id="level"
                name="level"
                defaultValue=""
                className="w-full [&_select]:h-10"
                required
              >
                <NativeSelectOption value="" disabled>
                  Select level
                </NativeSelectOption>
                <NativeSelectOption value="beginner">Beginner</NativeSelectOption>
                <NativeSelectOption value="intermediate">
                  Intermediate
                </NativeSelectOption>
                <NativeSelectOption value="advanced">Advanced</NativeSelectOption>
              </NativeSelect>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 25"
                className="h-10"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration</Label>
              <Input
                id="duration"
                name="duration"
                type="text"
                placeholder="e.g. 6 weeks"
                className="h-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="thumbnail">Thumbnail Image URL</Label>
            <Input
              id="thumbnail"
              name="thumbnail"
              type="url"
              placeholder="https://example.com/course-thumbnail.jpg"
              className="h-10"
              required
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-10 w-full bg-[#6D4AFF] text-white hover:bg-[#5A3BD9]"
          >
            {isSubmitting ? "Adding Course..." : "Add Course"}
          </Button>
        </form>
      </div>
    </div>
  );
}
