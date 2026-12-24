<script setup lang="ts">
import BookshelfFooter from "./BookshelfFooter.vue";
import "./footer-bookshelf.css";

const books = (...labels: string[]) => labels.map((label) => ({ label, href: "#top" }));
</script>

<template>
  <BookshelfFooter
    name="دار الورّاق"
    line="مكتبة حيّ تبيع الكتب وتعيرها، وتترك لك كرسيًّا قرب النافذة."
    :shelves="[
      { title: 'على الرف', books: books('وصل حديثًا', 'روايات', 'كتب الأطفال', 'شعر', 'مستعملة') },
      { title: 'في المكتبة', books: books('أمسية الخميس', 'نادي القراءة', 'أوقات العمل', 'المقهى') },
      { title: 'خدماتنا', books: books('استعارة', 'بع كتبك', 'بطاقة هدية', 'توصيل') },
    ]"
    note="مفتوحون كل يوم من العاشرة صباحًا حتى العاشرة مساءً"
    :contact="{ label: 'اكتب لنا', href: '#top' }"
  />
</template>
