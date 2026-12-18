import { useState, useRef, type ChangeEvent, type FormEvent } from "react";
import clsx from "clsx";
import { useTodos } from "../useTodo";
import type { CatFormValue, CatFormErrors, Category } from "./Type/Type";
import { HiOutlinePlusCircle, HiPlusCircle } from "react-icons/hi2";
import { FaEdit, FaTrash } from 'react-icons/fa';
import { ConfirmDeleteModal } from "../Modal/deleteModal";
import {CatEditModal} from "../Modal/catEditModal"

export default function Categories() {
  const [formData, setFormData] = useState<CatFormValue>({ category: "" });
  const [errors, setErrors] = useState<CatFormErrors>({});
  const [statusMessage, setStatusMessage] = useState<string>("");

  const inputRef = useRef<HTMLInputElement>(null);
  const { category } = formData;
  const { addCat, removeCat, cats, stats, editCat } = useTodos();
  const [catForm,setCatForm] = useState(false);

  const [catToDelete, setcatToDelete] = useState<{
    id: string;
    category: string;
  } | null>(null);

  const [catToEdit, setcatToEdit] = useState<Category | null>(null);


  const handleConfirmDelete = () => {
    if (!catToDelete) return;
    const deletedName = catToDelete.name;
    removeCat(catToDelete.id);
    setcatToDelete(null);
    setStatusMessage(`Category "${name}" deleted.`);
    inputRef.current?.focus();
  };


  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors.category) setErrors({});
  };

  function handleErrors() {
    const errs: CatFormErrors = {};
    const trimmed = category.trim();

    const startsWithLetter = /^\p{L}/u.test(trimmed);
    const validChars = /^[\p{L}\p{N}\s-]+$/u.test(trimmed);
    const hasLetter = /\p{L}/u.test(trimmed);

    if (!trimmed) {
      errs.category = "Category is required";
    } else if (!validChars) {
      errs.category = "Only letters, numbers, spaces, and hyphens are allowed";
    } else if (!hasLetter) {
      errs.category = "Category must contain at least one letter";
    } else if (!startsWithLetter) {
      errs.category = "Category must start with a letter";
    }

    return errs;
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = handleErrors();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      inputRef.current?.focus();
      return;
    }

    const createdName = formData.category.trim();
    setErrors({});
    addCat(createdName);
    setFormData({ category: "" });
    setCatForm(false);
    setStatusMessage(`Category "${createdName}" created.`);
  };




  return (
    <section className="pt-24 p-8 pb-24 lg:pl-32 md:pl-32 flex flex-col gap-8">
      {/* Screen-reader live region for add/delete feedback */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </div>

      { !catForm && (<button onClick={()=>setCatForm((v)=>v = !v)} className="group cursor-pointer flex items-start flex-col justify-center p-4">
      <HiOutlinePlusCircle  className="dark:group-hover:text-gray-300 dark:text-white" size={32} aria-hidden="true" />
        <span className="text-xs sm:text-sm dark:text-white dark:group-hover:text-gray-300">Create</span>
     </button>
     )}
      {catForm && (
      <form
        aria-labelledby="category-heading"
        noValidate
        onSubmit={handleSubmit}
        className="
        dark:md:shadow-[0px_8px_12px_rgba(255,255,255,0.2)] 
        dark:lg:shadow-[0px_8px_12px_rgba(255,255,255,0.2)]
        dark:border-slate-700
        flex flex-col w-full border border-gray-300 rounded-md gap-4 p-4 py-12 justify-center items-start"
      >
        <h1
          id="category-heading"
          className="text-2xl md:text-3xl mb-8 font-bold flex justify-center w-full dark:text-white dark:text-white text-gray-900"
        >
          Categories
        </h1>

        <label
          htmlFor="category"
          className={clsx(
            "font-medium dark:text-white",
            errors?.category ? "text-red-700" : "text-gray-800"
          )}
        >
          Category
        </label>

        <input
          ref={inputRef}
          maxLength={64}
          autoFocus
          autoComplete="off"
          id="category"
          name="category"
          value={category}
          onChange={handleChange}
          placeholder="Create new category..."
          className={clsx(
            errors?.category
              ? "border-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
              : "border-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 dark:focus-visible:outline-white focus-visible:outline-blue-600",
            "border-2 rounded-md p-4 w-full text-gray-900 dark:text-white dark:bg-slate-700 dark:border-slate-700"
          )}
          required
          aria-required="true"
          aria-invalid={Boolean(errors?.category)}
          aria-describedby={errors?.category ? "category-error" : undefined}
        />

        {errors?.category && (
          <p
            id="category-error"
            role="alert"
            className="text-sm font-medium text-red-700"
          >
            {errors.category}
          </p>
        )}

        <button
          type="submit"
          className="cursor-pointer border-2 border-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 text-white font-bold bg-blue-600 active:scale-95 hover:bg-blue-700 rounded-md p-4 w-full transition-colors"
        >
          Create
        </button>
      </form>
      )}

      {/* Category List Section */}
      <section
        aria-labelledby="all-categories-heading"
        className="p-6 flex w-full items-start flex-col justify-start"
      >
        <h2
          id="all-categories-heading"
          className="pb-2 text-start text-xl md:text-2xl font-bold w-full dark:text-white text-gray-900"
        >
          All Categories ({stats.totalCat})
        </h2>

        {cats.length === 0 ? (
          <p className="text-sm dark:text-gray-400 text-gray-700 mt-2">
            No categories yet. Add one above to get started.
          </p>
        ) : (
          <ul className="w-full">
            {cats.map((cat) => (
              <li
                className="flex justify-between items-center border-b-2 py-3 border-gray-300 dark:border-slate-700 text-gray-900"
                key={cat.id}
              >
                <span className="dark:text-white">{cat.category}</span>
                <div className="flex gap-2">
                <button
                      type="button"
                      onClick={() =>
                        setcatToEdit(cat)
                      }
                      aria-label={`Edit Category ${cat.category}`}
                      className="select-none cursor-pointer border-2 border-blue-700 bg-blue-600 rounded-md p-2 text-white font-medium hover:bg-blue-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 transition-colors"
                    >
                      <FaEdit className="h-4 w-4" aria-hidden="true"/>
                  </button>
                <button
                      type="button"
                      onClick={() => setcatToDelete({ id: cat.id, category: cat.category })}
                      aria-label={`Delete category ${cat.category}`}
                      className="cursor-pointer border-2 border-red-600 rounded-md px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 transition-colors"
                    >
                      <FaTrash className="h-4 w-4" aria-hidden="true"/>
                 </button>                 
                  </div>
              </li>
            ))}
          </ul>
        )}
      </section>

 {/* Confirm Delete Modal */}
      {catToDelete && (
        <ConfirmDeleteModal
          kind="category"
          todoName={catToDelete.category}
          onConfirm={handleConfirmDelete}
          onCancel={() => setcatToDelete(null)}
        />
      )}

 {/* Confirm Editcat Modal */}
      {catToEdit && (
        <CatEditModal
          cat={catToEdit}
          onCancel={() => setcatToEdit(null)}
          onConfirm={(changes) => {
           editCat(catToEdit.id, changes);
           setcatToEdit(null);
           setStatusMessage(`Category "${catToEdit.category}" updated.`);
          }}
        />
      )}

    </section>
  );
}
